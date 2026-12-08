# Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
# SPDX-License-Identifier: AGPL-3.0-only
"""hosting_sdk 1.30.3: the portfolio PDF is served from /portfolio/download."""

import json
import os
import unittest

SDK = os.path.abspath(os.path.join(os.path.dirname(__file__), os.pardir))
T = os.path.join(SDK, "templates")


def read(*p):
    with open(os.path.join(T, *p), encoding="utf-8") as f:
        return f.read()


class TestPdfRoute(unittest.TestCase):
    def test_page_links_to_own_route(self):
        lib = read("components", "custom", "studio", "studio-portfolio.ts")
        self.assertIn('export const PORTFOLIO_PDF_ROUTE = "/portfolio/download";', lib)
        self.assertIn("pdf: input.version ? PORTFOLIO_PDF_ROUTE : null,", lib)

    def test_route_streams_the_pdf(self):
        route = read("app", "portfolio", "download", "route.ts")
        self.assertIn("portfolioPdfSource(version)", route)
        self.assertIn('"content-type": "application/pdf"', route)
        self.assertNotIn("raw.githubusercontent.com", route)

    def test_route_is_installed(self):
        m = json.load(open(os.path.join(SDK, "manifest.json"), encoding="utf-8"))
        pairs = {(i["from"], i["to"]) for i in m["app_type"]["hosting"]["installs"]}
        self.assertIn(("templates/app/portfolio/download/route.ts", "app/portfolio/download/route.ts"), pairs)


if __name__ == "__main__":
    unittest.main()
