#!/usr/bin/env python3
"""Staging area for changes to the official roster (review gate, issue 80).

Agents write proposals to data/proposals/<id>.json; nothing here edits data/ghosts.json.
  python3 scripts/proposals.py --check      validate every proposal and data/decisions.json
  python3 scripts/proposals.py new DRAFT    stamp a draft (id, base, status, date) into data/proposals/
"""
import copy
import datetime
import hashlib
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import catalogue  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / 'data/proposals'
DECISIONS = ROOT / 'data/decisions.json'
REQUIRED = ['id', 'kind', 'target', 'field', 'proposed', 'source_ids', 'proposed_by', 'proposed_on', 'base', 'status']
OPTIONAL = ['note']
DRAFT_KEYS = ['kind', 'target', 'field', 'proposed', 'source_ids', 'proposed_by']
STATUSES = ['open', 'applied', 'rejected']
DECISION_KEYS = {'proposal_id', 'decision', 'note', 'decided_on', 'review_issue'}
CREATIVE_KEYS = {'abilities', 'weaknesses', 'triggers'}
DATE = re.compile(r'\d{4}-\d{2}-\d{2}$')
BASE = re.compile(r'sha256:[0-9a-f]{64}$')
SLUG = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*$')


class ProposalError(ValueError):
    pass


def base_hash(value):
    """Hash of an official value, so a proposal can tell when its target changed (see data/proposals/README.md)."""
    text = json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(',', ':'))
    return 'sha256:' + hashlib.sha256(text.encode('utf-8')).hexdigest()


class Context:
    """The official roster and known sources that proposals are checked against."""
    def __init__(self):
        self.data = catalogue.read('data/ghosts.json')
        self.evidence = catalogue.read('research/evidence.json')['sources']
        self.references = catalogue.read('data/references.json')['references']
        self.sources = {s['id'] for s in self.references + self.evidence}
        self.ghosts = {g['id']: g for g in self.data['ghosts']}


# --- kinds: each has a validator, a function giving the target's current value in a roster
# ({id: ghost}), and an applier ---

def claim_rules(p, ctx):
    ghost = ctx.ghosts.get(p['target'])
    if ghost is None:
        raise ProposalError(f'{p["id"]}: target "{p["target"]}" is not an official ghost')
    if not isinstance(p['field'], str) or p['field'] not in ghost['claims']:
        raise ProposalError(f'{p["id"]}: field must be one of the claims: {", ".join(ghost["claims"])}')


def claim_current(p, ghosts):
    return ghosts[p['target']]['claims'][p['field']]


def claim_apply(p, data):
    next(g for g in data['ghosts'] if g['id'] == p['target'])['claims'][p['field']] = copy.deepcopy(p['proposed'])


def new_ghost_rules(p, ctx):
    if not isinstance(p['target'], str) or not SLUG.match(p['target']):
        raise ProposalError(f'{p["id"]}: target "{p["target"]}" must be a lowercase slug like "kutti-chaathan"')
    if p['field'] is not None:
        raise ProposalError(f'{p["id"]}: field must be null for new_ghost')
    if not isinstance(p['proposed'], dict) or p['proposed'].get('id') != p['target']:
        raise ProposalError(f'{p["id"]}: proposed.id must equal target "{p["target"]}"')
    if p['status'] == 'open' and p['target'] in ctx.ghosts:
        raise ProposalError(f'{p["id"]}: "{p["target"]}" is already in the official roster')


def new_ghost_current(p, ghosts):
    return None


def new_ghost_apply(p, data):
    data['ghosts'].append(copy.deepcopy(p['proposed']))


# Later record kinds (images, posts, places, kits) add one entry here.
KINDS = {
    'claim_change': (claim_rules, claim_current, claim_apply),
    'new_ghost': (new_ghost_rules, new_ghost_current, new_ghost_apply),
}


def apply_one(p, data):
    """Return a copy of data with proposal p applied (in memory)."""
    data = copy.deepcopy(data)
    KINDS[p['kind']][2](p, data)
    return data


def is_stale(p, ctx):
    """An open proposal is stale when its target's official value no longer matches its base hash."""
    return p['status'] == 'open' and base_hash(KINDS[p['kind']][1](p, ctx.ghosts)) != p['base']


# --- checks ---

def check_shape(p, stem):
    if not isinstance(p, dict):
        raise ProposalError(f'{stem}: a proposal must be a JSON object')
    name = p.get('id', stem)
    missing = [k for k in REQUIRED if k not in p]
    if missing:
        raise ProposalError(f'{name}: missing key(s) {", ".join(missing)}')
    unknown = sorted(set(p) - set(REQUIRED) - set(OPTIONAL))
    if unknown:
        raise ProposalError(f'{name}: unknown key(s) {", ".join(unknown)}')
    if p['id'] != stem:
        raise ProposalError(f'{stem}.json: id "{p["id"]}" must equal the file name')
    if p['kind'] not in KINDS:
        raise ProposalError(f'{name}: unknown kind "{p["kind"]}" (known: {", ".join(KINDS)})')
    if p['status'] not in STATUSES:
        raise ProposalError(f'{name}: status must be one of {", ".join(STATUSES)}')
    if not isinstance(p['proposed_on'], str) or not DATE.match(p['proposed_on']):
        raise ProposalError(f'{name}: proposed_on must be YYYY-MM-DD')
    if not isinstance(p['base'], str) or not BASE.match(p['base']):
        raise ProposalError(f'{name}: base must be sha256:<64 hex>')
    if not isinstance(p['source_ids'], list):
        raise ProposalError(f'{name}: source_ids must be a list')
    if not isinstance(p['proposed_by'], str) or not p['proposed_by'].strip():
        raise ProposalError(f'{name}: proposed_by must be a non-empty string')


def check_sources(p, ctx):
    if not p['source_ids']:
        raise ProposalError(f'{p["id"]}: cite at least one source in source_ids')
    unknown = [s for s in p['source_ids'] if s not in ctx.sources]
    if unknown:
        raise ProposalError(f'{p["id"]}: unknown source id(s) {", ".join(unknown)}')


def check_creative(p, value, path='proposed'):
    """Abilities, weaknesses and triggers are game design, never sourced lore."""
    if isinstance(value, dict):
        for key, item in value.items():
            if key in CREATIVE_KEYS:
                if not isinstance(item, list) or not all(isinstance(i, dict) and i.get('basis') == 'creative_interpretation' for i in item):
                    raise ProposalError(f'{p["id"]}: {path}.{key} must be a list of items with basis "creative_interpretation"')
            check_creative(p, item, f'{path}.{key}')
    elif isinstance(value, list):
        for i, item in enumerate(value):
            check_creative(p, item, f'{path}[{i}]')


def check_proposal(p, ctx):
    KINDS[p['kind']][0](p, ctx)
    check_sources(p, ctx)
    check_creative(p, p['proposed'])
    if p['status'] == 'open':
        try:
            catalogue.validate(apply_one(p, ctx.data), ctx.evidence, ctx.references)
        except ProposalError:
            raise
        except ValueError as e:
            raise ProposalError(f'{p["id"]}: applying it would break data/ghosts.json ({e})') from None


def check_open_new_ghosts(proposals):
    seen = {}
    for p in proposals.values():
        if p['kind'] == 'new_ghost' and p['status'] == 'open':
            if p['target'] in seen:
                raise ProposalError(f'{p["id"]} and {seen[p["target"]]}: two open proposals add "{p["target"]}"')
            seen[p['target']] = p['id']


def load(folder=FOLDER):
    """Return {id: proposal} for every data/proposals/*.json, checking each file's shape."""
    proposals = {}
    for path in sorted(Path(folder).glob('*.json')):
        try:
            p = json.loads(path.read_text(encoding='utf-8'))
        except json.JSONDecodeError as e:
            raise ProposalError(f'{path.name}: invalid JSON ({e.msg}, line {e.lineno})') from None
        check_shape(p, path.stem)
        proposals[p['id']] = p
    return proposals


def check_decisions(proposals, path=DECISIONS):
    if not Path(path).exists():
        return []
    try:
        doc = json.loads(Path(path).read_text(encoding='utf-8'))
    except json.JSONDecodeError as e:
        raise ProposalError(f'data/decisions.json: invalid JSON ({e.msg})') from None
    if not isinstance(doc, dict) or set(doc) != {'decisions'} or not isinstance(doc['decisions'], list):
        raise ProposalError('data/decisions.json: must be {"decisions": [...]}')
    decided = set()
    for i, d in enumerate(doc['decisions']):
        where = f'data/decisions.json entry {i}'
        if not isinstance(d, dict) or set(d) != DECISION_KEYS:
            raise ProposalError(f'{where}: keys must be exactly {", ".join(sorted(DECISION_KEYS))}')
        if d['proposal_id'] not in proposals:
            raise ProposalError(f'{where}: unknown proposal "{d["proposal_id"]}"')
        if d['proposal_id'] in decided:
            raise ProposalError(f'{where}: "{d["proposal_id"]}" already has a decision')
        decided.add(d['proposal_id'])
        if d['decision'] not in ('approve', 'reject'):
            raise ProposalError(f'{where}: decision must be approve or reject')
        if type(d['review_issue']) is not int or d['review_issue'] < 1:
            raise ProposalError(f'{where}: review_issue must be a positive issue number')
        if not isinstance(d['decided_on'], str) or not DATE.match(d['decided_on']):
            raise ProposalError(f'{where}: decided_on must be YYYY-MM-DD')
        if not isinstance(d['note'], str):
            raise ProposalError(f'{where}: note must be a string')
    return doc['decisions']


def check_all(folder=FOLDER):
    """Validate every proposal and the decisions file. Returns (proposals, stale ids)."""
    ctx = Context()
    proposals = load(folder)
    for p in proposals.values():
        check_proposal(p, ctx)
    check_open_new_ghosts(proposals)
    check_decisions(proposals)
    return proposals, [pid for pid, p in proposals.items() if is_stale(p, ctx)]


def stamp(draft_path):
    """proposals.py new DRAFT: complete a draft and write it as a new open proposal."""
    draft = json.loads(Path(draft_path).read_text(encoding='utf-8'))
    name = draft.get('target', Path(draft_path).name) if isinstance(draft, dict) else Path(draft_path).name
    if not isinstance(draft, dict) or any(k not in draft for k in DRAFT_KEYS):
        raise ProposalError(f'{name}: a draft needs {", ".join(DRAFT_KEYS)}')
    if draft['kind'] not in KINDS:
        raise ProposalError(f'{name}: unknown kind "{draft["kind"]}"')
    today = datetime.date.today().isoformat()
    stem = f'{today}-{draft["target"]}-{draft["field"] or "new"}'
    pid, n = stem, 1
    while (FOLDER / f'{pid}.json').exists():
        n += 1
        pid = f'{stem}-{n}'
    ctx = Context()
    p = {'id': pid, **{k: draft[k] for k in DRAFT_KEYS}, 'proposed_on': today, 'base': base_hash(None), 'status': 'open',
         'note': draft.get('note')}
    if p['kind'] == 'claim_change' and p['target'] in ctx.ghosts and p['field'] in ctx.ghosts[p['target']]['claims']:
        p['base'] = base_hash(claim_current(p, ctx.ghosts))
    check_shape(p, pid)
    check_proposal(p, ctx)
    check_open_new_ghosts({**load(), pid: p})
    FOLDER.mkdir(parents=True, exist_ok=True)
    (FOLDER / f'{pid}.json').write_text(json.dumps(p, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    return pid


def main(argv):
    try:
        if argv == ['--check']:
            proposals, stale = check_all()
            for pid in stale:
                print(f'stale: {pid} (its target changed since it was proposed; apply_decisions will refuse it)')
            print(f'Validated {len(proposals)} proposal(s).')
            return 0
        if len(argv) == 2 and argv[0] == 'new':
            print(f'Wrote data/proposals/{stamp(argv[1])}.json')
            return 0
    except ProposalError as e:
        print(f'proposal error: {e}', file=sys.stderr)
        return 1
    print('usage: proposals.py --check | proposals.py new DRAFT.json', file=sys.stderr)
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
