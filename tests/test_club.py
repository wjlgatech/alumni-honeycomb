"""A club file is checked as data: plant each violation and the check must name it."""
import copy

import pytest

from honeycomb import club
from honeycomb.data import ROOT

CFG = club.load(ROOT / "data/clubs/yale-greater-china.yml")


def broken(mutate):
    """Apply one planted violation to a copy and return the check's messages."""
    c = copy.deepcopy(CFG)
    mutate(c)
    return "\n".join(club.check(c))


def test_real_club_keeps_every_rule():
    assert club.check(CFG) == []


def test_generated_page_is_current():
    assert club.sync_doc(CFG, ROOT / "docs/clubs/yale-greater-china.md", check_only=True) == []


@pytest.mark.parametrize("text", ["Pray before every meeting.", "We serve God first.", "以信仰为本", "Love the Bible."])
def test_religious_words_in_public_text_fail(text):
    assert "C2" in broken(lambda c: c["principles"][0].update(plain_en=text))


@pytest.mark.parametrize("text", ["We support reunification.", "Vote in the election.", "支持统一", "反对台独", "关心主权问题"])
def test_political_words_in_public_text_fail(text):
    assert "C2" in broken(lambda c: c["neutrality"][0].update(en=text))


def test_root_may_cite_scripture_and_ordinary_chinese_words_pass():
    assert "C2" not in broken(lambda c: c["principles"][0].update(root="Mark 10:43-45 (Bible)"))
    assert club.lint("创业精神") == []


def test_club_in_name_fails_yale_naming():
    assert "C9" in broken(lambda c: c["club"].update(name_en="Yale Greater China Club · Bay Area (proposed)"))


def test_founder_cannot_be_president():
    assert "C4" in broken(lambda c: c["governance"].update(lead=c["governance"]["founder"]))


def test_board_must_span_three_places():
    assert "C4" in broken(lambda c: c["governance"]["board"].update(origins_min=2))


def test_proposed_club_must_say_so():
    assert "C1" in broken(lambda c: c["club"].update(name_en="Yale Greater China Alumni (YGCA)"))
    assert "C1" in broken(lambda c: c["club"].update(status="recognized"))


def test_season_needs_every_branch_an_overlap_and_a_newcomer():
    assert "investment branch" in broken(lambda c: c.update(season1_projects=[p for p in c["season1_projects"] if "investment" not in p["branches"]]))
    def single(c):
        for p in c["season1_projects"]:
            p["branches"] = p["branches"][:1]
    assert "overlap" in broken(single)
    def no_newcomer(c):
        for p in c["season1_projects"]:
            p.pop("newcomer", None)
    assert "newcomer" in broken(no_newcomer)


def test_money_guard_cannot_be_dropped():
    assert "C7" in broken(lambda c: c.update(money=[m for m in c["money"] if m["id"] != "I1-no-pool"]))


def test_stance_future_history_now():
    assert "C10" in broken(lambda c: c["season1_projects"][0].pop("future_en"))
    assert "C10" in broken(lambda c: c["history"][0].update(source="wikipedia"))
    assert "C10" in broken(lambda c: c["season1"].update(end="2027-06-30"))
    assert "C10" in broken(lambda c: c.update(stance=[s for s in c["stance"] if s["id"] != "history"]))


def test_target_can_fail():
    assert "C8" in broken(lambda c: c["target"].pop("kill_by"))
    assert "C9" in broken(lambda c: c["target"].update(members_with_offer_and_ask_min=30))


def test_amplify_every_sister_gets_an_offer_first():
    assert "C11" in broken(lambda c: c["sisters"][0].pop("offer_en"))
    assert "C11" in broken(lambda c: c.update(amplify=[a for a in c["amplify"] if a["id"] != "A2-never-against"]))


def test_twelve_week_plan_is_precise_and_results_need_evidence():
    assert "C12" in broken(lambda c: c["plan_12w"]["weeks"].pop())
    assert "C12" in broken(lambda c: c["plan_12w"]["weeks"][0].update(segment="everyone"))
    assert "C12" in broken(lambda c: c["plan_12w"]["weeks"][0].update(bar="lots"))
    assert "C12" in broken(lambda c: c["plan_12w"]["weeks"][0].update(result={"value": 7}))
    assert "C12" not in broken(lambda c: c["plan_12w"]["weeks"][0].update(result={"value": 7, "evidence": "7 drafts in Gmail, 2026-12-21"}))


def test_registration_cannot_claim_submitted_without_evidence():
    assert "C12" in broken(lambda c: (c["registration"][0].update(status="submitted"), c["registration"][0].pop("evidence", None)))


def test_failure_modes_need_roots_mechanisms_and_real_evidence():
    assert "C13" in broken(lambda c: c["failure_modes"][0].update(evidence=["E99"]))
    assert "C13" in broken(lambda c: c["failure_modes"][0].pop("mechanism_en"))
    assert "C13" in broken(lambda c: c["evidence"][0].update(source="a blog"))
    assert "C13" in broken(lambda c: c.update(failure_modes=c["failure_modes"][:3]))
