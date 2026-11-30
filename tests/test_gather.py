"""Gather: a 10^n event from tables of <=10, one self-contained page, and a record that closes the loop."""

import copy
import json
import re
import subprocess

import pytest

from honeycomb import gather, summary
from honeycomb.data import ROOT, load

PAGE = ROOT / "web" / "gather.html"


@pytest.mark.parametrize("n,people,tables,organisers", [(1, 10, 1, 1), (2, 100, 10, 11), (3, 1000, 100, 111),
                                                         (4, 10_000, 1000, 1111), (5, 100_000, 10_000, 11_111)])
def test_every_size_is_tables_of_ten_with_one_coordinator_per_ten(n, people, tables, organisers):
    p = gather.plan(n)
    assert (p["people"], p["tables"], p["organisers"], p["layers"][-1]) == (people, tables, organisers, 1)


def test_what_everyone_shares_changes_with_size_and_zero_is_refused():
    assert [gather.plan(n)["plenary"] for n in (1, 2, 3, 5)] == ["none", "one_call", "clock", "clock"]
    with pytest.raises(ValueError):
        gather.plan(0)


def test_the_loop_compounds_from_the_hosts_who_said_yes():
    assert gather.next_size(7) == 70 and gather.next_size(-1) == 0


def test_design_keeps_its_rules_and_a_broken_agenda_is_caught():
    assert gather.check() == []
    cfg = copy.deepcopy(load("gather"))
    cfg["agenda"][0]["min"] += 5
    cfg["record"]["fields"].append("attendees")
    problems = gather.check(cfg)
    assert any("agenda is 45 minutes" in p for p in problems) and any("attendees" in p for p in problems)


def test_page_is_one_self_contained_file_with_current_data():
    html = PAGE.read_text(encoding="utf-8")
    assert gather.sync(check_only=True), "run: make build"
    for tag in re.findall(r"<(?:script|link|img|iframe)[^>]*>", html):
        for url in re.findall(r"(?:src|href)=\"([^\"]+)\"", tag):
            assert "//" not in url and not url.startswith("/"), url
    assert "<script src" not in html, "one file: every script is inline so the downloaded page works offline"
    assert "meet.google.com/" not in html and len(html.encode()) < 100_000


def test_china_tables_are_never_offered_a_blocked_tool():
    data = gather.payload()
    cn = [t["id"] for t in data["video"]["cn"]]
    assert "google-meet" not in cn and "zoom" not in cn and len(cn) >= 2
    assert data["video"]["world"], "the rest of the world has options too"


def test_public_page_links_to_gather():
    assert 'href="gather.html"' in (ROOT / "web" / "index.html").read_text(encoding="utf-8")


GOLDEN = [("Email me at someone@example.com", True, False), ("call 138 0013 8000", True, False), ("Room 2026 1130 at noon", False, False),
          ("call 13800138000", True, False), ("+1 415-555-0100 tonight", True, False),
          ("She was in hospital last week", False, True), ("他最近很焦虑", False, True),
          ("Move the session to Tuesday", False, False)]


def test_browser_lint_matches_the_python_release_check():
    """The page compiles summary.py's own patterns; both engines must flag the same golden strings."""
    lint = gather.payload()["lint"]
    for text, contact, sensitive in GOLDEN:
        assert bool(summary.EMAIL.search(text) or summary.PHONE.search(text)) == contact, text
        assert bool(summary.SENSITIVE.search(text)) == sensitive, text
    js = ("const L=JSON.parse(process.argv[1]),G=JSON.parse(process.argv[2]);"
          "const e=new RegExp(L.email),p=new RegExp(L.phone),s=new RegExp(L.sensitive,'i');"
          "console.log(JSON.stringify(G.map(([t])=>[e.test(t)||p.test(t),s.test(t)])))")
    out = subprocess.run(["node", "-e", js, json.dumps(lint), json.dumps(GOLDEN)], capture_output=True, text=True, check=True)
    assert json.loads(out.stdout) == [[c, s] for _, c, s in GOLDEN]
