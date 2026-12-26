# Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
#
# This program is free software: you can redistribute it and/or modify
# it under the terms of the GNU Affero General Public License as published
# by the Free Software Foundation, version 3.
#
# This program is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
# GNU Affero General Public License for more details.
#
# You should have received a copy of the GNU Affero General Public License
# along with this program. If not, see <https://www.gnu.org/licenses/>.
"""Cortex's terms and privacy policy (1.37.0): finished texts, and the main points on the order form say the same."""
import os
import re
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
T = os.path.join(HERE, os.pardir, "templates")


def read(*parts):
    with open(os.path.join(T, *parts), encoding="utf-8") as f:
        return f.read()


TERMS, PRIVACY = read("data", "legal", "terms.md"), read("data", "legal", "privacy.md")
ORDER = read("components", "custom", "studio", "studio-order.ts")


class TestLegalTexts(unittest.TestCase):
    def test_finished(self):
        for text in (TERMS, PRIVACY):
            self.assertRegex(text, r"\A# .+\n\nVersion of \d{1,2} [A-Z][a-z]+ 20\d\d\.\n")
            self.assertNotRegex(text, r"(?i)\bdraft\b|\[\.\.\.\]|\bTODO\b|\bVercel\b")
            for link in re.findall(r"\[([^\]]*)\]", text):
                self.assertTrue(link.strip())

    def test_no_address_in_one_piece(self):
        for text in (TERMS, PRIVACY):
            self.assertNotRegex(text, r"[\w.+-]+@[\w-]+\.\w+")

    def test_the_phases_are_worth_the_same_in_both_places(self):
        parts = [int(n) for n in re.search(r"STUDIO_PHASE_PARTS = \[([\d, ]+)\]", ORDER).group(1).split(",")]
        self.assertEqual(sum(parts), 100)
        self.assertEqual([int(n) for n in re.findall(r"(\d+)%", TERMS)], parts)

    def test_the_same_promises(self):
        for text in (TERMS, ORDER):
            self.assertRegex(text, r"[Tt]wo rounds of changes|two rounds of changes")
            self.assertIn("24 hours", text)
            self.assertIn("first 1,000 small business owners", text)
            self.assertNotIn("status page", ORDER.split("export function studioOrderTerms", 1)[1].split("];", 1)[0])


if __name__ == "__main__":
    unittest.main()
