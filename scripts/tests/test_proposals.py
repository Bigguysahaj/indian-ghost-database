"""Issues 81-90: scripts/proposals.py validates staged proposals in data/proposals/ and data/decisions.json.

Run all:       python3 -m unittest scripts/tests/test_proposals.py
Run one issue: python3 -m unittest scripts/tests/test_proposals.py -k test_81
"""
import datetime
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import review_gate_sandbox as sb  # noqa: E402


class ProposalCheck(unittest.TestCase):
    def setUp(self):
        self.root = sb.make_sandbox()
        self.addCleanup(shutil.rmtree, self.root, ignore_errors=True)

    def check(self, script='proposals.py', *args):
        r = sb.run(self.root, script, *(args or ('--check',)))
        return r.returncode, r.stdout + r.stderr

    def assertPasses(self, script='proposals.py'):
        code, out = self.check(script)
        self.assertEqual(code, 0, out)
        return out

    def assertRejects(self, name, script='proposals.py'):
        code, out = self.check(script)
        self.assertNotEqual(code, 0, f'expected --check to fail\n{out}')
        self.assertIn(name, out, 'the error names the offending proposal (id or file name)')
        if script == 'proposals.py':  # catalogue.py keeps its existing raise-ValueError style
            self.assertNotIn('Traceback', out, 'a clear error message, not a crash')

    def reset(self):
        shutil.rmtree(self.root / 'data/proposals', ignore_errors=True)
        (self.root / 'data/decisions.json').unlink(missing_ok=True)

    # 81 · proposal file shape
    def test_81_check_passes_with_no_proposals(self):
        shutil.rmtree(self.root / 'data/proposals', ignore_errors=True)
        self.assertPasses()

    def test_81_valid_proposals_pass(self):
        sb.write_proposal(self.root, sb.claim_proposal())
        sb.write_proposal(self.root, sb.new_ghost_proposal())
        self.assertPasses()

    def test_81_rejects_bad_shape(self):
        good = sb.claim_proposal()
        cases = {
            'missing base': {k: v for k, v in good.items() if k != 'base'},
            'missing proposed_by': {k: v for k, v in good.items() if k != 'proposed_by'},
            'unknown kind': dict(good, kind='edit_everything'),
            'unknown status': dict(good, status='approved'),
            'unknown top-level key': dict(good, extra='x'),
            'bad proposed_on': dict(good, proposed_on='7 Dec 2026'),
            'bad base': dict(good, base='abc'),
            'source_ids not a list': dict(good, source_ids='wiki-acheri'),
        }
        for label, bad in cases.items():
            with self.subTest(label):
                self.reset()
                sb.write_proposal(self.root, bad)
                self.assertRejects(good['id'])

    def test_81_rejects_id_that_differs_from_file_name(self):
        sb.write_proposal(self.root, sb.claim_proposal(), filename='renamed-by-hand.json')
        self.assertRejects('renamed-by-hand')

    def test_81_rejects_invalid_json(self):
        (self.root / 'data/proposals').mkdir(parents=True, exist_ok=True)
        (self.root / 'data/proposals/broken.json').write_text('{"id": ', encoding='utf-8')
        self.assertRejects('broken')

    def test_81_repo_proposals_are_valid_and_documented(self):
        readme = sb.ROOT / 'data/proposals/README.md'
        self.assertTrue(readme.exists(), 'data/proposals/README.md documents the proposal format')
        text = readme.read_text(encoding='utf-8')
        for key in ['kind', 'target', 'field', 'proposed', 'source_ids', 'proposed_by', 'proposed_on', 'base', 'status']:
            self.assertIn(f'`{key}`', text)
        r = subprocess.run([sys.executable, str(sb.ROOT / 'scripts/proposals.py'), '--check'], cwd=sb.ROOT,
                           capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

