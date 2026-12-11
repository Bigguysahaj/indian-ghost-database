#!/usr/bin/env python3
"""Report whether ghosts are "dossier complete" (docs/research/DOSSIER-GUIDE.md).

  python3 scripts/dossier_status.py ID [ID...]   fails if any listed ghost is incomplete
  python3 scripts/dossier_status.py --all        reports every ghost, never fails
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import catalogue  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
SEED = 'banerjee-2021'


def problems(ghost, dossier_path, reference_ids, source_ids):
    found = []
    claims = ghost['claims'].values()
    filled = [c for c in claims if c.get('value') is not None]
    if any(not c.get('source_ids') for c in filled) or any(c.get('status') != 'unknown' for c in claims if c.get('value') is None):
        found.append('a claim is filled without a source, or empty without status "unknown"')
    elif not ghost.get('research_questions'):
        found.append('research_questions is empty')
    if not Path(dossier_path).exists():
        found.append(f'no dossier research/ghosts/{Path(dossier_path).name}')
    else:
        try:
            catalogue.validate_dossier(Path(dossier_path), {ghost['id']}, source_ids)
        except (ValueError, SystemExit) as error:
            found.append(f'dossier invalid: {error}')
    if not any(s in reference_ids and s != SEED for c in filled for s in c['source_ids']):
        found.append('no claim cites a book, journal or primary reference')
    if any(c.get('status') == 'disputed' for c in claims) and not ghost.get('variants'):
        found.append('a claim is disputed but variants is empty')
    return found


def main(argv):
    ghosts = {g['id']: g for g in catalogue.read('data/ghosts.json')['ghosts']}
    references = {r['id'] for r in catalogue.read('data/references.json')['references']}
    sources = references | {s['id'] for s in catalogue.read('research/evidence.json')['sources']}
    report_all = argv == ['--all']
    ids = list(ghosts) if report_all else argv
    failed, complete = not ids, 0
    for ghost_id in ids:
        if ghost_id not in ghosts:
            print(f'{ghost_id}: unknown ghost id')
            failed = True
            continue
        found = problems(ghosts[ghost_id], ROOT / 'research/ghosts' / f'{ghost_id}.md', references, sources)
        complete += not found
        failed = failed or bool(found)
        print(f'{ghost_id}: ' + ('complete' if not found else 'incomplete - ' + '; '.join(found)))
    if report_all:
        print(f'dossier complete: {complete}/{len(ghosts)}')
        return 0
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
