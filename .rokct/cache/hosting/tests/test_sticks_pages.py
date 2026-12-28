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
"""usesticks.com's pages of this SDK (manifest app_type.sticks): each file imports only what the block installs or requires, the
menu's links have their page, every word has its Afrikaans, and the look is the shared one: no colour of their own, no spinner.

Stdlib only. Run: python3 hosting/nextjs/tests/test_sticks_pages.py"""

import json
import os
import re
import unittest

SDK_ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), os.pardir))
STICKS = os.path.join(SDK_ROOT, "templates", "sticks")
IMPORT = re.compile(r'(?:from\s+|import\s+|import\()"([^"]+)"')
COLOUR = r"#[0-9A-Fa-f]{3,8}\b|rgba?\(|hsla?\(\s*[\d.]|orange"
WORDS = re.compile(r'(?:\btx\(|\b(?:label|title|name|one|many|empty|hint|yes|ask|say|done|text|words|placeholder)[:=]\s*\{?)"([A-Z][^"{]{2,})"')


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def files(ending=(".ts", ".tsx", ".css")):
    return [os.path.join(at, n) for at, _, names in os.walk(os.path.join(STICKS, "app", "handson")) for n in names if n.endswith(ending)]


class SticksPages(unittest.TestCase):
    def setUp(self):
        self.block = json.loads(read(os.path.join(SDK_ROOT, "manifest.json")))["app_type"]["sticks"]

    def test_each_import_is_installed_or_required(self):
        known = {os.path.splitext(r)[0] for r in self.block["requires"]}
        known |= {os.path.splitext(os.path.relpath(p, STICKS))[0] for p in files()}
        for path in files((".ts", ".tsx")):
            for spec in IMPORT.findall(read(path)):
                bare = re.sub(r"\.(css|tsx?)$", "", spec)
                if spec.startswith("."):
                    bare = os.path.normpath(os.path.join(os.path.relpath(os.path.dirname(path), STICKS), bare))
                elif spec.startswith("@/"):
                    bare = bare[2:]
                else:
                    self.assertIn(spec.split("/")[0], ("react", "next", "server-only", "node:crypto", "@remixicon"), path)
                    continue
                self.assertTrue(bare in known or f"{bare}/index" in known, f"{spec} in {path}")

    def test_only_these_pages_reach_the_site_and_the_menu_opens_them(self):
        self.assertIs(self.block["common"], False)
        for one in self.block["installs"]:
            self.assertTrue(one["from"].startswith("templates/sticks/") and os.path.exists(os.path.join(SDK_ROOT, one["from"])), one)
            self.assertEqual(one["from"], "templates/sticks/" + one["to"])
        lines = "".join(i["replacement"] for i in self.block["integrations"])
        links = re.findall(r'href: "/([^"?]+)"', lines)
        self.assertGreater(len(links), 0)
        for link in links:
            folder = os.path.join(STICKS, "app", *link.removesuffix("/new").split("/"))
            self.assertTrue(any(os.path.isfile(os.path.join(folder, *at, "page.tsx")) for at in ((), ("[[...at]]",))), link)

    def test_every_word_has_its_afrikaans(self):
        book = {}
        i18n = os.path.join(STICKS, "app", "lib", "i18n", "sdk")
        for name in os.listdir(i18n):
            book.update(json.loads(read(os.path.join(i18n, name)))["af"]["__phrases"])
        for word, said in book.items():
            self.assertEqual(set(re.findall(r"\{\w+\}", word)), set(re.findall(r"\{\w+\}", said)), word)
        found = {w for path in files((".ts", ".tsx")) for w in WORDS.findall(read(path))}
        found |= set(re.findall(r'label: "([^"]+)"', "".join(i["replacement"] for i in self.block["integrations"])))
        self.assertGreater(len(found), 5)
        self.assertEqual(sorted(found - set(book)), [])

    def test_the_look_is_the_shared_one(self):
        for path in files():
            text = re.sub(r"/\*.*?\*/|//[^\n]*", "", read(path), flags=re.S)
            self.assertNotRegex(text, COLOUR, path)
            self.assertNotRegex(text, r"animate-spin|Loader|[Ss]pinner", path)
            self.assertNotRegex(text, r"/api/resource|frappe", path)


if __name__ == "__main__":
    unittest.main()
