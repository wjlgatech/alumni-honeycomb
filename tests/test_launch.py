"""Launch readiness ("Mama"): the rules would have said NO-GO on Dec 5, for the reasons that actually hurt."""

import copy

from honeycomb import launch
from honeycomb.data import load


def test_mama_plans_backwards_from_the_start_with_the_p90_drive():
    r = launch.runway("2026-12-05 17:00", 40)
    assert (r["arrive_by"], r["drive_budget_minutes"], r["leave_by"]) == ("2026-12-05 16:30", 60, "2026-12-05 15:30")
    assert r["alarms"] == ["2026-12-04 15:30", "2026-12-05 12:30", "2026-12-05 15:00", "2026-12-05 15:30"]


def test_dec5_is_no_go_for_every_reason_that_hurt():
    reasons = launch.check(load("launch")["events"][0])
    for want in ("39 min after Mama's leave-by", "5/5 speakers without a 60-min 1:1", "rehearsed fewer than 3",
                 "'car'", "no full dry run", "4 control surfaces", "replay_next_day", "plan B has no driver"):
        assert any(want in r for r in reasons), want
    assert len(reasons) == 8


def test_a_ready_event_is_go():
    ev = copy.deepcopy(load("launch")["events"][0])
    ev.update(host_left="2026-12-05 15:25", host_station="fixed", dry_run_days_before=1, plan_rehearsals={"A": 3, "B": 3, "C": 3},
              operator_surfaces=["studio"], china_path="live", co_host_has_producer_rights=True)
    for s in ev["speakers"]:
        s["interview_minutes"] = 60
    assert launch.check(ev) == []


def test_plans_are_bilingual_and_every_scenario_has_a_plan():
    assert launch.rules_check() == []
    cfg = copy.deepcopy(load("launch"))
    cfg["scenarios"][0]["plan"] = "D"
    cfg["plans"][1]["trigger"].pop("zh")
    problems = launch.rules_check(cfg)
    assert any("missing plan D" in p for p in problems) and any("plan B lacks trigger" in p for p in problems)


def test_drill_says_each_plan_as_one_when_then_sentence():
    en, zh = launch.drill(), launch.drill(lang="zh")
    assert en[0].startswith("A · Studio: When") and zh[1].startswith("B · 副主持接手: 如果")
    assert len(en) == len(load("launch")["plans"]) + len(load("launch")["scenarios"])
