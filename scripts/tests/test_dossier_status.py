"""Launch 10, issue 01: scripts/dossier_status.py reports whether a ghost is dossier complete."""
import contextlib
import io
import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'scripts'))
import dossier_status  # noqa: E402

DOSSIER = """# Testghost

## Sources
- `ref-book`

## Region
Bengal.

## Behaviours
Walks at night.

## Abilities
Creative interpretation of `behavior`.

## Weaknesses
Unknown — research needed.

## Triggers
Dusk.
"""
REFERENCE_IDS = {'ref-book', 'banerjee-2021'}
SOURCE_IDS = REFERENCE_IDS | {'wiki-page'}


def claim(value, source_ids, status):
    return {'value': value, 'source_ids': source_ids, 'status': status, 'note': ''}


def good_ghost():
    return {
        'id': 'testghost',
        'claims': {
            'behavior': claim('Walks at night.', ['ref-book'], 'documented'),
            'habitat': claim('Fields.', ['wiki-page'], 'provisional'),
            'nemesis': claim(None, [], 'unknown'),
        },
        'variants': [],
        'research_questions': ['Checked ref-book p. 12; nemesis not stated.'],
    }


class DossierStatus(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dossier = Path(tmp.name) / 'testghost.md'
        self.dossier.write_text(DOSSIER, encoding='utf-8')

    def problems(self, ghost):
        return dossier_status.problems(ghost, self.dossier, REFERENCE_IDS, SOURCE_IDS)

    def assert_one_problem(self, ghost):
        found = self.problems(ghost)
        self.assertEqual(len(found), 1, found)

    def test_good_ghost_is_complete(self):
        self.assertEqual(self.problems(good_ghost()), [])

    # (a) every claim cited or null/unknown, and research questions written
    def test_populated_claim_without_source(self):
        ghost = good_ghost()
        ghost['claims']['habitat']['source_ids'] = []
        self.assert_one_problem(ghost)

    def test_null_claim_not_marked_unknown(self):
        ghost = good_ghost()
        ghost['claims']['nemesis']['status'] = 'provisional'
        self.assert_one_problem(ghost)

    def test_empty_research_questions(self):
        ghost = good_ghost()
        ghost['research_questions'] = []
        self.assert_one_problem(ghost)

    # (b) research/ghosts/<id>.md exists and passes catalogue.validate_dossier
    def test_missing_dossier_file(self):
        self.dossier.unlink()
        self.assert_one_problem(good_ghost())

    def test_invalid_dossier_file(self):
        self.dossier.write_text(DOSSIER.replace('## Triggers\nDusk.\n', ''), encoding='utf-8')
        self.assert_one_problem(good_ghost())

    # (c) at least one populated claim cites a reference other than banerjee-2021
    def test_only_web_and_banerjee_sources(self):
        ghost = good_ghost()
        ghost['claims']['behavior']['source_ids'] = ['banerjee-2021', 'wiki-page']
        self.assert_one_problem(ghost)

    # (d) disputed claims have at least one variant
    def test_disputed_without_variant(self):
        ghost = good_ghost()
        ghost['claims']['habitat']['status'] = 'disputed'
        self.assert_one_problem(ghost)

    def test_disputed_with_variant_is_complete(self):
        ghost = good_ghost()
        ghost['claims']['habitat']['status'] = 'disputed'
        ghost['variants'] = [{'region': 'West', 'difference': 'Lives in rivers.', 'source_ids': ['wiki-page']}]
        self.assertEqual(self.problems(ghost), [])


class Cli(unittest.TestCase):
    def run_main(self, argv):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = dossier_status.main(argv)
        return code, out.getvalue()

    def test_all_reports_every_ghost_and_never_fails(self):
        total = len(json.loads((ROOT / 'data/ghosts.json').read_text(encoding='utf-8'))['ghosts'])
        code, out = self.run_main(['--all'])
        self.assertEqual(code, 0)
        self.assertRegex(out, rf'\b\d+/{total}\b')

    def test_unknown_id_fails(self):
        code, _ = self.run_main(['no-such-ghost'])
        self.assertNotEqual(code, 0)


if __name__ == '__main__':
    unittest.main()
