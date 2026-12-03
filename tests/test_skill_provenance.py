"""Pin the selected shared skill bytes, without claiming native execution."""
import hashlib
from pathlib import Path
import unittest

class SkillProvenance(unittest.TestCase):
    def test_selected_copies_equal_corrected_source(self):
        root=Path(__file__).resolve().parents[1]
        expected={"project-audit":"7725ca812830b61e5ed1e30cb23c24d419213c4c4a6bfdbe5056009ccd0d0698",
                  "knowledge-compound":"e636835e4a3d8c4f8be7e4b9b947743a59949afcd3f68bca27a66a91398c1a5f"}
        for name,digest in expected.items():
            with self.subTest(skill=name):
                agents=(root/".agents/skills"/name/"SKILL.md").read_bytes()
                claude=(root/".claude/skills"/name/"SKILL.md").read_bytes()
                self.assertEqual(agents,claude)
                self.assertEqual(hashlib.sha256(agents).hexdigest(),digest)
