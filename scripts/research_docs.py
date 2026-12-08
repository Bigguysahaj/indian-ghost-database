"""Validate data/references.json and data/candidates.json, and render the research docs.

    python3 scripts/research_docs.py          # regenerate docs/research/SOURCES.md and SOURCE-MAP.md
    python3 scripts/research_docs.py --check  # validate and fail if those files are stale

Standard library only, like catalogue.py.
"""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIDENCE = ['text_confirmed', 'cited_by_other', 'likely']
CONFIDENCE_LABEL = {'text_confirmed': 'found in text', 'cited_by_other': 'cited by another source', 'likely': 'likely, unchecked'}
REF_REQUIRED = ['id', 'type', 'title', 'author', 'year', 'url', 'regions', 'covers', 'access', 'verified', 'limitations']
CAND_REQUIRED = ['id', 'name', 'aliases', 'status', 'kind', 'region', 'hook', 'source_ids', 'evidence_level', 'locator', 'overlaps', 'cautions']
EVIDENCE_LEVELS = ['confirmed_in_source', 'needs_source_check', 'secondary_only']
TYPE_ORDER = ['book', 'gazetteer', 'report', 'journal', 'journal_article', 'article', 'primary_text', 'primary_text_translation',
              'encyclopedia', 'dictionary', 'archive']


def read(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8'))


def load():
    ghosts = read('data/ghosts.json')['ghosts']
    references = read('data/references.json')['references']
    evidence = read('research/evidence.json')['sources']
    candidates = read('data/candidates.json')['candidates']
    return ghosts, references, evidence, candidates


def validate(ghosts, references, evidence, candidates):
    ghost_ids = {g['id'] for g in ghosts}
    source_ids = [s['id'] for s in references + evidence]
    if len(source_ids) != len(set(source_ids)):
        raise ValueError('Duplicate source IDs across references and evidence')
    known = set(source_ids)
    for r in references:
        if r.get('bibliography_status') == 'seed_list':
            continue
        missing = [k for k in REF_REQUIRED if k not in r]
        if missing:
            raise ValueError(f'reference {r.get("id")}: missing {missing}')
        if not str(r['url']).startswith('http'):
            raise ValueError(f'reference {r["id"]}: url must be http(s)')
        for cover in r['covers']:
            if cover['ghost_id'] not in ghost_ids:
                raise ValueError(f'reference {r["id"]}: unknown ghost id {cover["ghost_id"]}')
            if cover['confidence'] not in CONFIDENCE:
                raise ValueError(f'reference {r["id"]}: bad confidence {cover["confidence"]}')
            if cover['confidence'] == 'text_confirmed' and not cover.get('locator'):
                raise ValueError(f'reference {r["id"]}: text_confirmed cover for {cover["ghost_id"]} needs a locator')
    cand_ids = [c['id'] for c in candidates]
    if len(cand_ids) != len(set(cand_ids)):
        raise ValueError('Duplicate candidate IDs')
    for c in candidates:
        missing = [k for k in CAND_REQUIRED if k not in c]
        if missing:
            raise ValueError(f'candidate {c.get("id")}: missing {missing}')
        if c['id'] in ghost_ids:
            raise ValueError(f'candidate {c["id"]}: already in data/ghosts.json; remove it from candidates')
        if c['status'] != 'candidate' or c['evidence_level'] not in EVIDENCE_LEVELS:
            raise ValueError(f'candidate {c["id"]}: bad status or evidence_level')
        if not set(c['source_ids']) <= known:
            raise ValueError(f'candidate {c["id"]}: unresolved source ids {sorted(set(c["source_ids"]) - known)}')
        if c['evidence_level'] == 'confirmed_in_source' and not c['source_ids']:
            raise ValueError(f'candidate {c["id"]}: confirmed_in_source needs source_ids')
        if not set(c['overlaps']) <= ghost_ids:
            raise ValueError(f'candidate {c["id"]}: overlaps names unknown ghost ids')


def cell(text):
    return str(text if text is not None else '—').replace('|', '\\|').replace('\n', ' ')


def render_sources(references, candidates):
    out = ['# Research sources', '', 'Generated from `data/references.json` by `scripts/research_docs.py`. Edit the JSON, then regenerate.', '',
           '`verified` means the link resolved and the title and author matched on the date shown. It does **not** mean anyone has read the work for every ghost it lists.',
           'Coverage confidence: **found in text** = the name or passage was found in a scan of the work (locator given); **cited by another source** = another reference cites this work for the ghost; **likely, unchecked** = region or subject match only.', '',
           f'{len(references)} references.', '']
    by_type = {}
    for r in references:
        by_type.setdefault(r.get('type', 'book'), []).append(r)
    for t in sorted(by_type, key=lambda t: TYPE_ORDER.index(t) if t in TYPE_ORDER else 99):
        out += [f'## {t.replace("_", " ").capitalize()}', '']
        for r in by_type[t]:
            year = r.get('year') or 'n.d.'
            out.append(f'### `{r["id"]}`: {r["title"]}')
            out.append('')
            out.append(f'{r["author"]}, {year}' + (f', {r["publisher"]}' if r.get('publisher') else '') + f'. [Link]({r["url"]})' +
                       ''.join(f' · [alt]({u})' for u in r.get('urls', [])[1:]))
            out.append('')
            meta = [f'Regions: {", ".join(r.get("regions", []))}', f'Access: {r.get("access", "—")}',
                    f'Verified: {"yes, " + str(r.get("verified_on")) if r.get("verified") else "no"}']
            out.append(' · '.join(meta))
            out.append('')
            if r.get('covers'):
                out.append('Covers: ' + ', '.join(f'`{c["ghost_id"]}` ({CONFIDENCE_LABEL[c["confidence"]]}' + (f': {c["locator"]}' if c.get('locator') else '') + ')' for c in r['covers']))
                out.append('')
            if r.get('notes'):
                out += [f'Notes: {r["notes"]}', '']
            out += [f'Limitations: {r.get("limitations") or r.get("rights", "—")}', '']
    out += ['## Candidate ghosts', '', 'From `data/candidates.json`. Not yet in the catalogue; the site does not load them.', '',
            '| ID | Name | Region | Hook | Evidence | Sources |', '| --- | --- | --- | --- | --- | --- |']
    for c in candidates:
        out.append(f'| `{c["id"]}` | {cell(c["name"])} | {cell(c["region"])} | {cell(c["hook"])} | {c["evidence_level"]} | {", ".join(f"`{s}`" for s in c["source_ids"]) or "—"} |')
    return '\n'.join(out) + '\n'


def render_map(ghosts, references):
    covers = {g['id']: [] for g in ghosts}
    for r in references:
        for c in r.get('covers', []):
            covers[c['ghost_id']].append((CONFIDENCE.index(c['confidence']), r['id'], c))
    out = ['# Per-ghost source map', '', 'Generated from `data/references.json` (`covers`) by `scripts/research_docs.py`. Do not edit by hand.', '',
           'Read sources for each ghost in this order: the Banerjee chapter (the seed list), then **found in text** sources, then **cited by another source**, then **likely**. '
           'Ghosts with no regional source below should start with `claus-south-asian-folklore-2003`, the Banerjee chapter, and a source search (see DOSSIER-GUIDE.md).', '',
           '| # | Ghost | Sources to check (best first) |', '| --- | --- | --- |']
    for g in ghosts:
        seed = g['seed_reference']
        num = seed['entry_number'] if seed else '—'
        items = [f'`banerjee-2021` ch. p. {seed["chapter_start_page"]}'] if seed else []
        for _, rid, c in sorted(covers[g['id']], key=lambda x: (x[0], x[1])):
            items.append(f'`{rid}` ({CONFIDENCE_LABEL[c["confidence"]]}' + (f': {c["locator"]}' if c.get('locator') else '') + ')')
        if len(items) <= 1:
            items.append('no regional source mapped yet')
        out.append(f'| {num} | [{g["name"]}](../../ghosts/{g["id"]}.md) | {cell("<br>".join(items))} |')
    return '\n'.join(out) + '\n'


def outputs():
    ghosts, references, evidence, candidates = load()
    validate(ghosts, references, evidence, candidates)
    return {'docs/research/SOURCES.md': render_sources(references, candidates),
            'docs/research/SOURCE-MAP.md': render_map(ghosts, references)}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    for path, content in outputs().items():
        target = ROOT / path
        if args.check:
            if not target.exists() or target.read_text(encoding='utf-8') != content:
                raise ValueError(f'Stale generated file: {path} (run python3 scripts/research_docs.py)')
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(content, encoding='utf-8')
    print('Research docs valid and up to date.' if args.check else 'Wrote docs/research/SOURCES.md and SOURCE-MAP.md.')


if __name__ == '__main__':
    main()
