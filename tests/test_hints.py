"""Every icon says what it is; the main page opens in three levels (Paul, 2026-12-02).

The rule: a cursor resting on (or a keyboard focus on, or a long-press on) any icon shows ONE plain sentence about it,
and web/index.html opens in three levels (1 Glance · 2 Explain · 3 Everything). The behaviour lives in web/hint-kit.js,
a byte-for-byte pinned copy of agentic-portfolio public/hint-kit.js v1.2; this file checks the parts a browser is not needed
for. The real-browser count (icons vs described) is agentic-portfolio `scripts/icon-hint-audit.mjs`.
"""

from __future__ import annotations

import hashlib
import json
import re

from honeycomb.data import ROOT

WEB = ROOT / "web"
KIT = WEB / "hint-kit.js"
# sha256 of agentic-portfolio public/hint-kit.js v1.2. Change it only by copying a new upstream version byte-for-byte.
KIT_SHA256 = "bf8e5052eca3a03f5ee5493d91bf77147bdb5deced7f2a3e7dec0c1df5be1dde"
KIT_TAG = '<script src="hint-kit.js" defer></script>'
KIT_INLINE = ('<script id="hint-kit">', "</script><!-- /hint-kit -->")  # gather.html: one offline file, kit inlined
CJK = re.compile(r"[㐀-鿿豈-﫿]")


def pages() -> list:
    return sorted(WEB.glob("*.html"))


def hints(html: str) -> list[tuple[str, str]]:
    """Every hint sentence a page can show: literal data-hint / data-hint-zh attributes and the #hints JSON island."""
    out = [(m.group(1) or "en", m.group(2)) for m in re.finditer(r'data-hint(?:-(zh))?="([^"\\]*)"', html)]
    island = re.search(r'<script id="hints" type="application/json">(.*?)</script>', html, re.S)
    if island:
        for key, h in json.loads(island.group(1)).items():
            out += [("en", h.get("en", "")), ("zh", h.get("zh", ""))]
    return out


def sentence_problem(lang: str, text: str) -> str:
    """Why `text` is not ONE plain sentence (4-30 English words, or 8-60 Chinese characters); '' if it is."""
    text = text.strip()
    if lang == "zh":
        n = len(CJK.findall(text))
        if not 8 <= n <= 60:
            return f"{n} Chinese characters (want 8-60)"
        if re.search(r"[。！？][^\s]", text):
            return "more than one sentence"
        return ""
    n = len(text.split())
    if not 4 <= n <= 30:
        return f"{n} words (want 4-30)"
    if re.search(r"[.!?]\s+\S", text):
        return "more than one sentence"
    return ""


def test_kit_is_the_pinned_upstream_copy():
    data = KIT.read_bytes()
    assert hashlib.sha256(data).hexdigest() == KIT_SHA256, (
        "web/hint-kit.js is not the pinned v1.2 copy; never edit it here, copy agentic-portfolio public/hint-kit.js and re-pin")
    assert data.startswith(b"/* hint-kit.js v1")


def test_every_page_loads_the_kit():
    kit = KIT.read_text(encoding="utf-8")
    for page in pages():
        html = page.read_text(encoding="utf-8")
        inline = KIT_INLINE[0] + kit + KIT_INLINE[1] in html
        assert html.count(KIT_TAG) == 1 or inline, f"{page.name}: add {KIT_TAG} (or the inlined kit between its markers)"


def test_every_hint_is_one_short_sentence():
    seen = 0
    for page in pages():
        for lang, text in hints(page.read_text(encoding="utf-8")):
            seen += 1
            problem = sentence_problem(lang, text)
            assert not problem, f"{page.name} [{lang}] {problem}: {text!r}"
    assert seen >= 40, "the hints went missing"


def test_hint_keys_resolve_in_both_languages():
    """A page that switches 中文/English carries both sentences for every key it uses."""
    for page in pages():
        html = page.read_text(encoding="utf-8")
        island = re.search(r'<script id="hints" type="application/json">(.*?)</script>', html, re.S)
        keys = set(re.findall(r'data-hint-key="([a-z0-9]+)"', html))
        if not island:
            assert not keys, f"{page.name}: data-hint-key without a #hints island"
            continue
        table = json.loads(island.group(1))
        assert keys <= set(table), f"{page.name}: no hint for {sorted(keys - set(table))}"
        for key, h in table.items():
            assert h.get("en") and h.get("zh"), f"{page.name}: hint {key!r} needs en and zh"


def test_main_page_opens_in_three_levels():
    html = (WEB / "index.html").read_text(encoding="utf-8")
    assert len(re.findall(r"<[a-z]+ data-levels[ >]", html)) == 1, "exactly one level switch on the main page"
    assert re.findall(r'<button data-level-tab="([123])"', html) == ["1", "2", "3"]
    marks = re.findall(r'data-level-min="(\d)"', html)
    assert set(marks) == {"2", "3"}, "content is classified into level 2 and level 3"
    meet = re.search(r'<div class="card" id="meet"([^>]*)>', html)
    assert meet and "data-level-min" not in meet.group(1), "level 1 keeps its one action: the meeting sign-up"
    starters = re.search(r'<div class="chips" id="starters"([^>]*)>', html)
    assert starters and "data-level-min" not in starters.group(1), "the one-tap starters never hide behind a level"


def test_sentence_rule_catches_a_bad_hint():
    assert sentence_problem("en", "Logo.")
    assert sentence_problem("en", "This is the logo. Click it to go home now.")
    assert sentence_problem("zh", "标志")
    assert not sentence_problem("zh", "校友蜂巢的标志，点一下回到首页。")
