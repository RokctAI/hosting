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

"""No code word where people read (agent queue item 816). tx() prints its text as it is, so a code such as &ldquo;
inside it stood on Cortex's home page as those letters. Between tags the same code is a real quote mark.

Run:  python3 -m unittest discover -s hosting/nextjs/tests
"""

import glob
import os
import re
import unittest

from test_studio_showcase import TEMPLATES

# tx("...") or tx('...') or tx(`...`), with a code such as &ldquo; or &#39; in its text
CODE = re.compile(r"""\btx\(\s*(["'`])(?:(?!\1).)*?&(?:[a-zA-Z]+|#\d+|#x[0-9a-fA-F]+);""", re.S)


def code_words(text):
    """The line numbers where a text given to tx() holds a code word."""
    return [text.count("\n", 0, m.start()) + 1 for m in CODE.finditer(text)]


class TestNoCodeWords(unittest.TestCase):
    def test_the_look_itself(self):
        self.assertEqual(code_words('a\n{tx("&ldquo;")}{tx(c.ask)}'), [2])
        self.assertEqual(code_words("{tx('We don&#39;t know')}"), [1])
        self.assertEqual(code_words('&ldquo;{tx(c.ask)}&rdquo; {tx("Q & A; more")} {tx("a")} &amp;'), [])

    def test_no_text_for_people_holds_one(self):
        pages = glob.glob(os.path.join(TEMPLATES, "**", "*.tsx"), recursive=True)
        self.assertGreater(len(pages), 20)
        found = []
        for page in pages:
            with open(page, encoding="utf-8") as f:
                found += [f"{os.path.relpath(page, TEMPLATES)}:{line}" for line in code_words(f.read())]
        self.assertEqual(found, [], "tx() prints these letter for letter; write the character itself, or the code between tags")


if __name__ == "__main__":
    unittest.main()
