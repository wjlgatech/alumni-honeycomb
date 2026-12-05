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
    # The one network script is futuremake.io's optional sister.js; offline it does not load and nothing breaks.
    html = PAGE.read_text(encoding="utf-8").replace(
        '<script src="https://futuremake.io/engage/sister.js" data-site="honeycomb" defer></script>', "")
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


@pytest.mark.parametrize("p,seeds,lo,hi", [(0.05, 10, 0.0, 0.001), (0.15, 1, 0.62, 0.64), (0.15, 5, 0.99, 0.995), (0.2, 3, 0.99, 1.0)])
def test_compounding_odds_follow_the_branching_process(p, seeds, lo, hi):
    """Below R=1 every chain dies however many seeds; at p=0.15 five seed tables survive 99.3% of the time."""
    assert lo <= gather.odds(p, seeds)["survive"] <= hi


def test_the_design_meets_its_own_survival_bar_and_a_weak_target_fails():
    cfg = copy.deepcopy(load("gather"))
    cfg["compounding"]["target_p"] = 0.11
    assert any("survival bar" in p for p in gather.check(cfg))


def test_returned_records_say_growing_at_risk_or_dying():
    rec = lambda people, hosts: {"people": people, "hosts_next": hosts}
    assert gather.observed([rec(10, 2), rec(8, 1)])["verdict"] == "growing"
    assert gather.observed([rec(10, 1), rec(10, 1), rec(10, 0)])["verdict"] == "dying"
    assert gather.observed([rec(10, 1), rec(10, 1), rec(10, 2)])["verdict"] == "at risk"  # 4/30 = 13%
    assert gather.observed([])["verdict"] == "dying"


def test_the_odds_table_in_the_doc_matches_the_code():
    """docs/GATHER.md quotes survival odds; recompute every cell so prose cannot drift from the math."""
    doc = (ROOT / "docs" / "GATHER.md").read_text(encoding="utf-8")
    rows = re.findall(r"^\| \**(0\.\d+)\** \| \**[\d.]+\** \| (.+) \|$", doc, re.M)
    assert len(rows) == 5
    for p, cells in rows:
        quoted = [c.strip(" *") for c in cells.split("|")]
        for seeds, cell in zip((1, 3, 5, 10), quoted):
            got = gather.odds(float(p), seeds)["survive"] * 100
            if cell.startswith("≈"):
                assert abs(got - float(cell.strip("≈%"))) < 1, (p, seeds, cell, got)
            else:
                assert abs(got - float(cell.rstrip("%"))) < 0.6, (p, seeds, cell, got)


def test_launch_kit_is_china_safe_and_its_media_exist():
    """web/launch.html loads nothing from other domains, and every poster/video it offers is committed."""
    html = (ROOT / "web" / "launch.html").read_text(encoding="utf-8")
    for tag in re.findall(r"<(?:script|link|img|iframe)[^>]*>", html):
        for url in re.findall(r"(?:src|href)=\"([^\"]+)\"", tag):
            assert "//" not in url or url.startswith("https://futuremake.io/"), url
    for media in set(re.findall(r"launch/[\w-]+\.(?:png|mp4)", html)):
        assert (ROOT / "web" / media).stat().st_size > 10_000, media
