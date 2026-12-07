#!/usr/bin/env python3
"""Staging area for changes to the official roster (review gate, issue 80).

Agents write proposals to data/proposals/<id>.json; nothing here edits data/ghosts.json.
`python3 scripts/proposals.py --check` validates every proposal.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / 'data/proposals'
REQUIRED = ['id', 'kind', 'target', 'field', 'proposed', 'source_ids', 'proposed_by', 'proposed_on', 'base', 'status']
OPTIONAL = ['note']
STATUSES = ['open', 'applied', 'rejected']
DATE = re.compile(r'\d{4}-\d{2}-\d{2}$')
BASE = re.compile(r'sha256:[0-9a-f]{64}$')


class ProposalError(ValueError):
    pass


def no_rules(proposal):
    """Placeholder validator: kind-specific rules arrive in issues 82-86."""


def not_yet(proposal, data):
    raise NotImplementedError('applying proposals arrives with scripts/apply_decisions.py (issue 91)')


# One entry per kind: (validator, applier). Later record kinds add one line here.
KINDS = {
    'claim_change': (no_rules, not_yet),
    'new_ghost': (no_rules, not_yet),
}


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


def load(folder=FOLDER):
    """Return {id: proposal} for every data/proposals/*.json, raising ProposalError on the first bad one."""
    proposals = {}
    for path in sorted(Path(folder).glob('*.json')):
        try:
            p = json.loads(path.read_text(encoding='utf-8'))
        except json.JSONDecodeError as e:
            raise ProposalError(f'{path.name}: invalid JSON ({e.msg}, line {e.lineno})') from None
        check_shape(p, path.stem)
        KINDS[p['kind']][0](p)
        proposals[p['id']] = p
    return proposals


def main(argv):
    if argv != ['--check']:
        print('usage: proposals.py --check', file=sys.stderr)
        return 2
    try:
        proposals = load()
    except ProposalError as e:
        print(f'proposal error: {e}', file=sys.stderr)
        return 1
    print(f'Validated {len(proposals)} proposal(s).')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
