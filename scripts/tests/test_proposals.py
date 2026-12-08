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

    # 82 · claim_change targets an official ghost and a known claim field
    def test_82_claim_change_needs_known_target_and_field(self):
        good = sb.claim_proposal()
        for label, bad in {'unknown ghost': dict(good, target='no-such-ghost'),
                           'unknown field': dict(good, field='abilities'),
                           'no field': dict(good, field=None)}.items():
            with self.subTest(label):
                self.reset()
                sb.write_proposal(self.root, bad)
                self.assertRejects(good['id'])

    # 83 · new_ghost target is a free, valid ghost id
    def test_83_new_ghost_target_must_be_free(self):
        good = sb.new_ghost_proposal()
        already = sb.new_ghost_proposal(target='aacheri', name='Aacheri')
        twin = sb.new_ghost_proposal(id=f'{sb.TODAY}-test-spirit-new-2')
        cases = {  # label: (proposals to write, text the error must contain)
            'already official': ([already], already['id']),
            'proposed.id differs from target': ([dict(good, proposed=dict(good['proposed'], id='other-spirit'))], good['id']),
            'not a slug': ([sb.new_ghost_proposal(target='Test Spirit', id=f'{sb.TODAY}-bad-slug-new')], 'bad-slug'),
            'two open proposals for one id': ([good, twin], 'test-spirit'),
        }
        for label, (bad, needle) in cases.items():
            with self.subTest(label):
                self.reset()
                for p in bad:
                    sb.write_proposal(self.root, p)
                self.assertRejects(needle)

    def test_83_applied_new_ghost_for_an_official_id_is_fine(self):
        sb.write_proposal(self.root, sb.new_ghost_proposal(target='aacheri', name='Aacheri', status='applied'))
        self.assertPasses()

    # 84 · applying an open proposal in memory keeps data/ghosts.json valid
    def test_84_proposal_must_keep_catalogue_valid(self):
        good = sb.claim_proposal()
        claim = good['proposed']
        entry = sb.new_ghost_proposal()['proposed']
        populated_name_only = json.loads(json.dumps(entry))
        populated_name_only['claims']['habitat'] = dict(claim)
        cases = {
            'populated claim without sources': dict(good, proposed=dict(claim, source_ids=[])),
            'claim cites unknown source': dict(good, proposed=dict(claim, source_ids=['no-such-source'])),
            'bad claim status': dict(good, proposed=dict(claim, status='certain')),
            'claim missing note': dict(good, proposed={k: v for k, v in claim.items() if k != 'note'}),
            'null value marked provisional': dict(good, proposed=dict(claim, value=None)),
            'new ghost: name_only with a populated claim': sb.new_ghost_proposal(proposed=populated_name_only),
            'new ghost: missing required key': sb.new_ghost_proposal(proposed={k: v for k, v in entry.items() if k != 'variants'}),
        }
        for label, bad in cases.items():
            with self.subTest(label):
                self.reset()
                sb.write_proposal(self.root, bad)
                self.assertRejects(bad['id'])

    # 85 · every proposal cites at least one known source for the reviewer
    def test_85_top_level_sources_known_and_non_empty(self):
        for label, bad in {'no sources': sb.new_ghost_proposal(source_ids=[]),
                           'unknown source': sb.new_ghost_proposal(source_ids=['no-such-source'])}.items():
            with self.subTest(label):
                self.reset()
                sb.write_proposal(self.root, bad)
                self.assertRejects(bad['id'])

    # 86 · abilities, weaknesses and triggers are always creative_interpretation
    def test_86_creative_fields_need_creative_basis(self):
        entry = sb.new_ghost_proposal()['proposed']
        def with_ext(ext):
            return sb.new_ghost_proposal(proposed=dict(entry, extensions=ext))
        cases = {
            'abilities without basis': with_ext({'abilities': [{'text': 'Walks through walls.'}]}),
            'weaknesses with a sourced basis': with_ext({'weaknesses': [{'text': 'Iron.', 'basis': 'sourced'}]}),
            'nested triggers without basis': with_ext({'kit': {'triggers': [{'text': 'Calling its name.'}]}}),
            'abilities as a bare string': with_ext({'abilities': 'Flies.'}),
        }
        for label, bad in cases.items():
            with self.subTest(label):
                self.reset()
                sb.write_proposal(self.root, bad)
                self.assertRejects(bad['id'])
        self.reset()
        sb.write_proposal(self.root, with_ext({'abilities': [{'text': 'Walks through walls.', 'basis': 'creative_interpretation'}]}))
        self.assertPasses()

    # 87 · stale proposals are reported, not failed
    def test_87_reports_stale_proposals_without_failing(self):
        stale = sb.claim_proposal(base=sb.base_hash({'value': 'an older habitat'}))
        fresh = sb.claim_proposal(target='chudail', field='habitat', id=f'{sb.TODAY}-chudail-habitat')
        sb.write_proposal(self.root, stale)
        sb.write_proposal(self.root, fresh)
        out = self.assertPasses()
        stale_lines = [line for line in out.splitlines() if 'stale' in line.lower()]
        self.assertTrue(any(stale['id'] in line for line in stale_lines), out)
        self.assertFalse(any(fresh['id'] in line for line in stale_lines), out)

    # 88 · data/decisions.json is well formed and points at real proposals
    def test_88_valid_decisions_pass(self):
        p = sb.claim_proposal()
        sb.write_proposal(self.root, p)
        sb.write_decisions(self.root, [sb.decision(p['id'])])
        self.assertPasses()

    def test_88_rejects_bad_decisions(self):
        p = sb.claim_proposal()
        d = sb.decision(p['id'])
        cases = {
            'unknown proposal': [dict(d, proposal_id='no-such-proposal')],
            'bad verdict': [dict(d, decision='maybe')],
            'two decisions for one proposal': [d, dict(d, decision='reject')],
            'missing review issue': [{k: v for k, v in d.items() if k != 'review_issue'}],
            'review issue not a positive integer': [dict(d, review_issue='12')],
            'bad decided_on': [dict(d, decided_on='yesterday')],
            'unknown key': [dict(d, approved_by='me')],
        }
        for label, bad in cases.items():
            with self.subTest(label):
                self.reset()
                sb.write_proposal(self.root, p)
                sb.write_decisions(self.root, bad)
                self.assertRejects('decisions')

    def test_88_repo_has_an_empty_decisions_file(self):
        path = sb.ROOT / 'data/decisions.json'
        self.assertTrue(path.exists(), 'data/decisions.json is committed')
        self.assertIsInstance(json.loads(path.read_text(encoding='utf-8')).get('decisions'), list)

    # 89 · catalogue.py --check also runs the proposal check
    def test_89_catalogue_check_runs_proposal_check(self):
        self.assertPasses('catalogue.py')
        bad = sb.claim_proposal(kind='edit_everything')
        sb.write_proposal(self.root, bad)
        self.assertRejects(bad['id'], 'catalogue.py')

    # 90 · proposals.py new DRAFT stamps id, base, status and date
    def test_90_new_stamps_a_draft(self):
        p = sb.claim_proposal()
        draft = {k: p[k] for k in ['kind', 'target', 'field', 'proposed', 'source_ids', 'proposed_by']}
        tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, tmp, ignore_errors=True)
        (tmp / 'draft.json').write_text(json.dumps(draft), encoding='utf-8')
        today = datetime.date.today().isoformat()
        for n, expected_id in enumerate([f'{today}-aacheri-habitat', f'{today}-aacheri-habitat-2']):
            code, out = self.check('proposals.py', 'new', tmp / 'draft.json')
            self.assertEqual(code, 0, out)
            files = sorted((self.root / 'data/proposals').glob('*.json'))
            self.assertEqual(len(files), n + 1, 'a second run adds a file, it never overwrites')
            made = sb.read_proposal(self.root, expected_id)
            self.assertEqual(made['id'], expected_id)
            self.assertEqual(made['status'], 'open')
            self.assertEqual(made['proposed_on'], today)
            self.assertEqual(made['base'], p['base'])
            self.assertEqual({k: made[k] for k in draft}, draft)
        self.assertPasses()

    def test_90_new_refuses_an_invalid_draft(self):
        p = sb.claim_proposal(source_ids=['no-such-source'])
        draft = {k: p[k] for k in ['kind', 'target', 'field', 'proposed', 'source_ids', 'proposed_by']}
        tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, tmp, ignore_errors=True)
        (tmp / 'draft.json').write_text(json.dumps(draft), encoding='utf-8')
        code, out = self.check('proposals.py', 'new', tmp / 'draft.json')
        self.assertNotEqual(code, 0, out)
        self.assertNotIn('Traceback', out)
        self.assertIn('aacheri', out, 'the error names the draft it refused')
        self.assertEqual(list((self.root / 'data/proposals').glob('*.json')), [], 'nothing written')


if __name__ == '__main__':
    unittest.main()
