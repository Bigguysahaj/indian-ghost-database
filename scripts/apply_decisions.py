#!/usr/bin/env python3
"""The only writer of data/ghosts.json (review gate, issue 80).

  python3 scripts/apply_decisions.py
      Apply data/decisions.json: approved open proposals go into data/ghosts.json and become
      `applied`; rejected ones become `rejected`. Running it again changes nothing.
  python3 scripts/apply_decisions.py --from-issue-body FILE --issue N
      First import the owner's decisions from a review issue body (its ```json block), then apply.

All or nothing: if any approved proposal is stale, or the result would be invalid, nothing is written.
"""
import argparse
import copy
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import catalogue  # noqa: E402
import proposals as P  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
BLOCK = re.compile(r'```json[ \t]*\r?\n(.*?)\r?\n[ \t]*```', re.S)
SENT_KEYS = {'proposal_id', 'decision', 'note', 'decided_on'}
REGENERATE = ['catalogue.py', 'sync_site.py', 'research_docs.py']


def dump(value):
    return json.dumps(value, indent=2, ensure_ascii=False) + '\n'


def read_issue_body(path, issue, decisions, proposals):
    """Return the decisions to append from a review issue body; raise ProposalError if it is unusable."""
    text = Path(path).read_text(encoding='utf-8')
    match = BLOCK.search(text)
    if not match:
        raise P.ProposalError(f'{path}: no ```json block with decisions found in the issue body')
    try:
        sent = json.loads(match.group(1))['decisions']
    except (json.JSONDecodeError, KeyError, TypeError):
        raise P.ProposalError(f'{path}: the ```json block must be {{"decisions": [...]}}') from None
    decided = {d['proposal_id'] for d in decisions}
    new = []
    for d in sent:
        if not isinstance(d, dict) or set(d) != SENT_KEYS:
            raise P.ProposalError(f'{path}: each decision needs exactly {", ".join(sorted(SENT_KEYS))}')
        if d['proposal_id'] not in proposals:
            raise P.ProposalError(f'{path}: unknown proposal "{d["proposal_id"]}"')
        if d['proposal_id'] in decided:
            continue  # already decided: importing the same issue twice adds nothing
        decided.add(d['proposal_id'])
        new.append(dict(d, review_issue=issue))
    return new


def plan(ctx, proposals, decisions):
    """Work out the new roster and proposal statuses in memory. Returns (data, changed proposals)."""
    data, changed = copy.deepcopy(ctx.data), {}
    for d in decisions:
        p = proposals[d['proposal_id']]
        if p['status'] != 'open':
            continue
        if d['decision'] == 'reject':
            changed[p['id']] = dict(p, status='rejected')
            continue
        ghosts = {g['id']: g for g in data['ghosts']}  # the roster built so far, earlier approvals included
        if p['kind'] == 'new_ghost' and p['target'] in ghosts:
            raise P.ProposalError(f'{p["id"]}: stale, "{p["target"]}" is already in the roster')
        if P.base_hash(P.KINDS[p['kind']][1](p, ghosts)) != p['base']:
            raise P.ProposalError(f'{p["id"]}: stale, its target changed since it was proposed; nothing was applied')
        P.KINDS[p['kind']][2](p, data)
        changed[p['id']] = dict(p, status='applied')
    catalogue.validate(data, ctx.evidence, ctx.references)
    return data, changed


def regenerate():
    for script in REGENERATE:
        path = ROOT / 'scripts' / script
        if path.exists():
            r = subprocess.run([sys.executable, str(path)], cwd=ROOT, capture_output=True, text=True)
            if r.returncode:
                last = (r.stderr or r.stdout).strip().splitlines()[-1:] or ['(no output)']
                raise P.ProposalError(f'{script} failed after applying: {last[0]}')


def main(argv):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--from-issue-body', metavar='FILE')
    parser.add_argument('--issue', type=int)
    args = parser.parse_args(argv)
    if bool(args.from_issue_body) != (args.issue is not None) or (args.issue is not None and args.issue < 1):
        parser.error('--from-issue-body FILE and --issue N (a positive number) go together')
    try:
        proposals, _ = P.check_all()
        decisions = P.check_decisions(proposals)
        imported = read_issue_body(args.from_issue_body, args.issue, decisions, proposals) if args.from_issue_body else []
        decisions = decisions + imported
        ctx = P.Context()
        data, changed = plan(ctx, proposals, decisions)
    except ValueError as e:
        print(f'apply_decisions: {e}', file=sys.stderr)
        return 1
    writes = {}
    if imported:
        writes[ROOT / 'data/decisions.json'] = dump({'decisions': decisions})
    for pid, p in changed.items():
        writes[P.FOLDER / f'{pid}.json'] = dump(p)
    applied = [pid for pid, p in changed.items() if p['status'] == 'applied']
    if applied:
        writes[ROOT / 'data/ghosts.json'] = dump(data)
    originals = {path: path.read_text(encoding='utf-8') for path in writes}
    for path, text in writes.items():
        path.write_text(text, encoding='utf-8')
    if applied:
        try:
            regenerate()
        except ValueError as e:
            for path, text in originals.items():  # roll back so the repo is never half-updated
                path.write_text(text, encoding='utf-8')
            try:
                regenerate()
            except ValueError:
                pass
            print(f'apply_decisions: {e}\nNothing was applied.', file=sys.stderr)
            return 1
    rejected = len(changed) - len(applied)
    print(f'Imported {len(imported)} decision(s); applied {len(applied)}, rejected {rejected} proposal(s).')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
