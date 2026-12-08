"""References, candidates and generated research docs stay valid and in sync."""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'scripts'))
import research_docs  # noqa: E402


class ResearchDocs(unittest.TestCase):
    def test_references_and_candidates_validate(self):
        research_docs.validate(*research_docs.load())

    def test_generated_docs_in_sync(self):
        for path, content in research_docs.outputs().items():
            with self.subTest(path=path):
                self.assertEqual((ROOT / path).read_text(encoding='utf-8'), content, f'run python3 scripts/research_docs.py')

    def test_every_ghost_in_source_map(self):
        ghosts, *_ = research_docs.load()
        text = (ROOT / 'docs/research/SOURCE-MAP.md').read_text(encoding='utf-8')
        for g in ghosts:
            with self.subTest(ghost=g['id']):
                self.assertIn(f'(../../ghosts/{g["id"]}.md)', text)

    def test_candidates_are_not_in_catalogue(self):
        ghosts, _, _, candidates = research_docs.load()
        self.assertFalse({c['id'] for c in candidates} & {g['id'] for g in ghosts})

    def test_rejects_unknown_ghost_in_covers(self):
        ghosts, references, evidence, candidates = research_docs.load()
        bad = [dict(references[1], covers=[{'ghost_id': 'not-a-ghost', 'confidence': 'likely', 'locator': None}])] + references[2:]
        with self.assertRaises(ValueError):
            research_docs.validate(ghosts, [references[0]] + bad, evidence, candidates)

    def test_rejects_candidate_with_unknown_source(self):
        ghosts, references, evidence, candidates = research_docs.load()
        bad = [dict(candidates[0], source_ids=['no-such-source'])] + candidates[1:]
        with self.assertRaises(ValueError):
            research_docs.validate(ghosts, references, evidence, bad)


if __name__ == '__main__':
    unittest.main()
