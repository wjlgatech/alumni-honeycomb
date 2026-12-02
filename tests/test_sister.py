"""Every page joins futuremake.io's feedback loops with one line (sister.js): the privacy-first beacon and the
"Something off?" reader-notes button (agentic-webapp principles P13 + P14). Notes are owner-only at futuremake.io."""

from __future__ import annotations

import re

from honeycomb.data import ROOT

SISTER_TAG = '<script src="https://futuremake.io/engage/sister.js" data-site="honeycomb" defer></script>'


def test_every_page_loads_sister_js_as_honeycomb():
    for page in sorted((ROOT / "web").glob("*.html")):
        html = page.read_text(encoding="utf-8")
        assert html.count(SISTER_TAG) == 1, f"{page.name}: add {SISTER_TAG}"


def test_no_other_foreign_script():
    """sister.js is the only script from another host; futuremake.io is reachable from mainland China."""
    for page in sorted((ROOT / "web").glob("*.html")):
        srcs = re.findall(r'<script[^>]*src="([^"]+)"', page.read_text(encoding="utf-8"))
        foreign = [s for s in srcs if "//" in s and s != "https://futuremake.io/engage/sister.js"]
        assert not foreign, f"{page.name}: {foreign}"


def test_pages_with_a_footer_give_the_notes_button_a_slot():
    for page in sorted((ROOT / "web").glob("*.html")):
        html = page.read_text(encoding="utf-8")
        footer = re.search(r"<footer>(.*?)</footer>", html, re.S)
        if footer:
            assert "<div data-page-notes-slot></div>" in footer.group(1), f"{page.name}: put the notes slot in the footer"
