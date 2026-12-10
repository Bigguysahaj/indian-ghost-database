"""Issue 75: posts cite ids that exist, and each X thread fits X."""
import json, re, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def ids(path, key):
    return {r['id'] for r in json.loads((ROOT / path).read_text(encoding='utf-8'))[key]}


class Posts(unittest.TestCase):
    def test_posts(self):
        ghosts = ids('data/ghosts.json', 'ghosts') | ids('data/candidates.json', 'candidates')
        sources = ids('data/references.json', 'references') | ids('research/evidence.json', 'sources')
        posts = [p for p in (ROOT / 'docs/posts').glob('*.md') if p.name != '_template.md']
        self.assertGreaterEqual(len(posts), 3)
        self.assertTrue((ROOT / 'docs/posts/_template.md').exists())
        for path in posts:
            with self.subTest(path.name):
                _, front, body = path.read_text(encoding='utf-8').split('---\n', 2)
                meta = dict(line.split(': ', 1) for line in front.strip().splitlines())
                self.assertEqual({'title', 'ghost_ids', 'source_ids', 'date'}, set(meta))
                self.assertLessEqual(set(json.loads(meta['ghost_ids'])), ghosts)
                self.assertLessEqual(set(json.loads(meta['source_ids'])), sources)
                thread = re.findall(r'^\d\. (.+)$', body.split('## X thread\n')[1], re.M)
                self.assertTrue(5 <= len(thread) <= 8, len(thread))
                for tweet in thread:  # X counts any link as 23 characters
                    self.assertLessEqual(len(re.sub(r'https?://\S+|pretalok\.art\S*', 'x' * 23, tweet)), 280, tweet)


if __name__ == '__main__':
    unittest.main()
