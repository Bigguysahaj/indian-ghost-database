"""Issues 91-95: scripts/apply_decisions.py is the only writer of data/ghosts.json.

Run all:       python3 -m unittest scripts/tests/test_apply_decisions.py
Run one issue: python3 -m unittest scripts/tests/test_apply_decisions.py -k test_91
"""
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import review_gate_sandbox as sb  # noqa: E402


class ApplyDecisions(unittest.TestCase):
    def setUp(self):
        self.root = sb.make_sandbox(images=True, site=True)
        self.addCleanup(shutil.rmtree, self.root, ignore_errors=True)
        self.claim = sb.claim_proposal()
        self.newg = sb.new_ghost_proposal()
        self.waiting = sb.claim_proposal(target='chudail', id=f'{sb.TODAY}-chudail-habitat')
        for p in (self.claim, self.newg, self.waiting):
            sb.write_proposal(self.root, p)

    def ghosts_text(self):
        return (self.root / 'data/ghosts.json').read_text(encoding='utf-8')

    def apply(self, *args):
        r = sb.run(self.root, 'apply_decisions.py', *args)
        return r.returncode, r.stdout + r.stderr

    # 91 · approved open proposals are written into data/ghosts.json, once
    def test_91_applies_approved_proposals_once(self):
        sb.write_decisions(self.root, [sb.decision(self.claim['id']), sb.decision(self.newg['id'])])
        code, out = self.apply()
        self.assertEqual(code, 0, out)
        data = json.loads(self.ghosts_text())
        self.assertEqual(sb.ghost(data, 'aacheri')['claims']['habitat'], self.claim['proposed'])
        self.assertEqual(data['ghosts'][-1], self.newg['proposed'], 'a new ghost is appended at the end')
        self.assertEqual(len(data['ghosts']), len(sb.official()['ghosts']) + 1)
        self.assertEqual(sb.ghost(data, 'chudail'), sb.ghost(sb.official(), 'chudail'), 'undecided proposals are not applied')
        self.assertEqual(self.ghosts_text(), json.dumps(data, indent=2, ensure_ascii=False) + '\n', 'same JSON style as today')
        for p, status in ((self.claim, 'applied'), (self.newg, 'applied'), (self.waiting, 'open')):
            self.assertEqual(sb.read_proposal(self.root, p['id']), dict(p, status=status), 'only status changes')
        before = self.ghosts_text()
        code, out = self.apply()
        self.assertEqual(code, 0, out)
        self.assertEqual(self.ghosts_text(), before, 'running again changes nothing')
        self.assertEqual(sb.read_proposal(self.root, self.claim['id'])['status'], 'applied')

    # 92 · rejected proposals are archived without touching data/ghosts.json
    def test_92_rejects_are_archived(self):
        before = self.ghosts_text()
        sb.write_decisions(self.root, [sb.decision(self.claim['id'], 'reject', note='Source does not say this.')])
        code, out = self.apply()
        self.assertEqual(code, 0, out)
        self.assertEqual(self.ghosts_text(), before)
        self.assertEqual(sb.read_proposal(self.root, self.claim['id']), dict(self.claim, status='rejected'))
        self.assertEqual(sb.read_proposal(self.root, self.waiting['id'])['status'], 'open')

    # 93 · a stale proposal stops the whole run and nothing is written
    def test_93_refuses_stale_proposals(self):
        stale = sb.claim_proposal(target='nishidaak', id=f'{sb.TODAY}-nishidaak-habitat',
                                  base=sb.base_hash({'value': 'what the agent saw last week'}))
        sb.write_proposal(self.root, stale)
        sb.write_decisions(self.root, [sb.decision(self.claim['id']), sb.decision(stale['id'])])
        before = self.ghosts_text()
        code, out = self.apply()
        self.assertNotEqual(code, 0, out)
        self.assertIn(stale['id'], out)
        self.assertIn('stale', out.lower())
        self.assertNotIn('Traceback', out)
        self.assertEqual(self.ghosts_text(), before, 'all or nothing')
        self.assertEqual(sb.read_proposal(self.root, self.claim['id'])['status'], 'open')
        self.assertEqual(sb.read_proposal(self.root, stale['id'])['status'], 'open')

    # 94 · applying regenerates the catalogue outputs and the site copy
    def test_94_regenerates_outputs(self):
        sb.write_decisions(self.root, [sb.decision(self.claim['id'])])
        code, out = self.apply()
        self.assertEqual(code, 0, out)
        value = self.claim['proposed']['value']
        self.assertIn(value, (self.root / 'ghosts/aacheri.md').read_text(encoding='utf-8'))
        site = sb.read_json(self.root, 'site/public/data/ghosts.json')
        self.assertEqual(sb.ghost(site, 'aacheri')['claims']['habitat']['value'], value)
        check = sb.run(self.root, 'catalogue.py', '--check')
        self.assertEqual(check.returncode, 0, check.stdout + check.stderr)

    # 95 · --from-issue-body imports the owner's decisions from a review issue
    def body(self, decisions):
        tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, tmp, ignore_errors=True)
        text = ('Decisions from the review page.\n\n```json\n'
                + json.dumps({'decisions': decisions}, indent=2) + '\n```\n\nSent from /review/.\n')
        # GitHub stores issue bodies with CRLF line endings.
        (tmp / 'body.md').write_bytes(text.replace('\n', '\r\n').encode('utf-8'))
        return tmp / 'body.md'

    def test_95_imports_issue_body_then_applies(self):
        earlier = sb.decision(self.newg['id'], 'reject', review_issue=7)
        sb.write_decisions(self.root, [earlier])
        sent = [{'proposal_id': self.claim['id'], 'decision': 'approve', 'note': '', 'decided_on': sb.TODAY}]
        body = self.body(sent)
        code, out = self.apply('--from-issue-body', body, '--issue', 140)
        self.assertEqual(code, 0, out)
        decisions = sb.read_json(self.root, 'data/decisions.json')['decisions']
        self.assertEqual(decisions, [earlier, dict(sent[0], review_issue=140)], 'appended, with the issue number')
        self.assertEqual(sb.ghost(json.loads(self.ghosts_text()), 'aacheri')['claims']['habitat'], self.claim['proposed'])
        code, out = self.apply('--from-issue-body', body, '--issue', 140)
        self.assertEqual(code, 0, out)
        self.assertEqual(sb.read_json(self.root, 'data/decisions.json')['decisions'], decisions, 'importing twice adds nothing')

    def test_95_refuses_bad_issue_bodies(self):
        sb.write_decisions(self.root, [])
        unknown = self.body([{'proposal_id': 'no-such-proposal', 'decision': 'approve', 'note': '', 'decided_on': sb.TODAY}])
        no_block = self.body([])
        no_block.write_text('I approve everything!', encoding='utf-8')
        for label, (path, needle) in {'unknown proposal': (unknown, 'no-such-proposal'),
                                      'no json block': (no_block, 'json')}.items():
            with self.subTest(label):
                code, out = self.apply('--from-issue-body', path, '--issue', 141)
                self.assertNotEqual(code, 0, out)
                self.assertNotIn('Traceback', out)
                self.assertIn(needle, out.lower(), 'the error says what is wrong')
                self.assertEqual(sb.read_json(self.root, 'data/decisions.json')['decisions'], [], 'nothing imported')


if __name__ == '__main__':
    unittest.main()
