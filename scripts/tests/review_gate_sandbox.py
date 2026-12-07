"""Test helper (not a test file) for the review gate, issues 81-101.

Builds a throwaway copy of the repo so scripts can be run as black boxes, and
builds valid proposals and decisions. The base hash rule below is the spec:

    base = 'sha256:' + sha256(json.dumps(value, sort_keys=True, ensure_ascii=False,
                                         separators=(',', ':')).encode('utf-8')).hexdigest()

where value is the target's current official value: ghost['claims'][field] for
claim_change, and None (the ghost does not exist yet) for new_ghost.
"""
import copy
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
# Small enough to copy per test. images/ is symlinked only when a test asks for it.
COPY = ['scripts', 'data', 'research', 'schema', 'ghosts', 'GHOSTS.md']
TODAY = '2026-12-07'


def base_hash(value):
    text = json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(',', ':'))
    return 'sha256:' + hashlib.sha256(text.encode('utf-8')).hexdigest()


def official():
    return json.loads((ROOT / 'data/ghosts.json').read_text(encoding='utf-8'))


def ghost(data, gid):
    return next(g for g in data['ghosts'] if g['id'] == gid)


def make_sandbox(images=False, site=False):
    """Copy the repo's data and scripts into a temp dir. Returns its Path; delete with shutil.rmtree."""
    root = Path(tempfile.mkdtemp(prefix='review-gate-'))
    for name in COPY:
        src = ROOT / name
        if src.is_dir():
            shutil.copytree(src, root / name, ignore=shutil.ignore_patterns('__pycache__', '*.pyc'))
        elif src.exists():
            shutil.copy2(src, root / name)
    if images:
        os.symlink(ROOT / 'images', root / 'images')
    if site:
        (root / 'site/public').mkdir(parents=True)
        shutil.copytree(ROOT / 'site/public/data', root / 'site/public/data')
    return root


def claim_proposal(target='aacheri', field='habitat', value='Hill tops and lonely ridges.',
                   source_ids=('wiki-acheri',), **overrides):
    """A valid open claim_change proposal against the current official data."""
    current = ghost(official(), target)['claims'].get(field)
    pid = f'{TODAY}-{target}-{field}'
    p = {
        'id': pid,
        'kind': 'claim_change',
        'target': target,
        'field': field,
        'proposed': {'value': value, 'source_ids': list(source_ids), 'status': 'provisional',
                     'note': 'Test proposal.'},
        'source_ids': list(source_ids),
        'proposed_by': 'test-agent',
        'proposed_on': TODAY,
        'base': base_hash(current),
        'status': 'open',
        'note': None,
    }
    p.update(overrides)
    return p


def new_ghost_proposal(target='test-spirit', name='Test spirit', source_ids=('wiki-acheri',), **overrides):
    """A valid open new_ghost proposal: the entry template, name-only, all claims unknown."""
    entry = json.loads((ROOT / 'data/entry-template.json').read_text(encoding='utf-8'))
    entry['id'], entry['name'] = target, name
    p = {
        'id': f'{TODAY}-{target}-new',
        'kind': 'new_ghost',
        'target': target,
        'field': None,
        'proposed': entry,
        'source_ids': list(source_ids),
        'proposed_by': 'test-agent',
        'proposed_on': TODAY,
        'base': base_hash(None),
        'status': 'open',
        'note': None,
    }
    p.update(overrides)
    return p


def write_proposal(root, proposal, filename=None):
    folder = Path(root) / 'data/proposals'
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / (filename or f'{proposal["id"]}.json')
    path.write_text(json.dumps(proposal, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    return path


def read_proposal(root, pid):
    return json.loads((Path(root) / 'data/proposals' / f'{pid}.json').read_text(encoding='utf-8'))


def decision(proposal_id, verdict='approve', review_issue=123, note='', decided_on=TODAY):
    return {'proposal_id': proposal_id, 'decision': verdict, 'note': note,
            'decided_on': decided_on, 'review_issue': review_issue}


def write_decisions(root, decisions):
    path = Path(root) / 'data/decisions.json'
    path.write_text(json.dumps({'decisions': decisions}, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    return path


def read_json(root, rel):
    return json.loads((Path(root) / rel).read_text(encoding='utf-8'))


def write_json(root, rel, value):
    (Path(root) / rel).write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


def run(root, script, *args):
    """Run scripts/<script> inside the sandbox. Returns CompletedProcess (text)."""
    return subprocess.run([sys.executable, str(Path(root) / 'scripts' / script), *map(str, args)],
                          cwd=root, capture_output=True, text=True)


def git(root, *args):
    env = dict(os.environ, GIT_AUTHOR_NAME='t', GIT_AUTHOR_EMAIL='t@example.invalid',
               GIT_COMMITTER_NAME='t', GIT_COMMITTER_EMAIL='t@example.invalid')
    return subprocess.run(['git', '-C', str(root), *args], capture_output=True, text=True, check=True, env=env).stdout


def git_sandbox():
    """A sandbox that is a git repo with one commit on branch 'main' and a checked-out branch 'work'."""
    root = make_sandbox()
    git(root, 'init', '-q', '-b', 'main')
    git(root, 'add', '-A')
    git(root, 'commit', '-q', '-m', 'base')
    git(root, 'checkout', '-q', '-b', 'work')
    return root


def commit(root, message='change'):
    git(root, 'add', '-A')
    git(root, 'commit', '-q', '--allow-empty', '-m', message)


def with_claim(data, target, field, claim):
    data = copy.deepcopy(data)
    ghost(data, target)['claims'][field] = claim
    return data
