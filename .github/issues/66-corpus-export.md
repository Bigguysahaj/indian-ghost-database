# 66 · Generate the corpus: `data/corpus/pret-a-lok.json` and `docs/corpus/` book view

**Why:** phase 3 (part of 65). One file people can download, and one readable edition, both generated from the same data.

## Acceptance
- [ ] `scripts/corpus.py` writes `data/corpus/pret-a-lok.json` containing `{version, generated_from, licence, ghosts, references, evidence, candidates, taxonomy (if present)}`, and `docs/corpus/README.md` plus one Markdown chapter per region. Each chapter has front matter, ghost sections with cited claims, a bibliography and an index of names and aliases.
- [ ] `--check` fails if either output is stale. It is added to `.github/workflows/validate.yml`.
- [ ] Copyright: no book text, only the catalogue's own summaries.

## Files
`scripts/corpus.py`, `scripts/tests/test_corpus.py`, `data/corpus/`, `docs/corpus/`, `.github/workflows/validate.yml`.

## Test
`python3 -m unittest scripts/tests/test_corpus.py`: the JSON has 84+ ghosts, every source id resolves, and the Markdown is in sync.

## Out of scope
Site UI, PDF/EPUB export (later).

**Labels:** v2, feature, good-first-agent
