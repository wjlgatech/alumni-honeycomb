"""The connection menu: many credible tools run by others (M1–M5), one record kept by us."""

import copy
import datetime as dt

from honeycomb import summary, tools
from honeycomb.data import ROOT, load, load_hive


def cfg():
    return copy.deepcopy(load("tools"))


def test_menu_keeps_its_rules_and_the_doc_table_is_current():
    assert tools.check(load("tools")) == []
    assert tools.sync_doc(check_only=True), "run: python -m honeycomb tools table"


def test_we_never_host_a_tool():
    c = cfg()
    c["tools"][0]["hosted_by"] = "the honeycomb network"
    c["tools"][1]["hosting"] = "us"
    problems = tools.check(c)
    assert any("hosted by us" in p for p in problems) and any("hosting must be" in p for p in problems)


def test_every_job_needs_two_ready_options_in_china_and_elsewhere():
    c = cfg()
    c["tools"] = [t for t in c["tools"] if t["id"] not in ("tencent-meeting", "jitsi-meet")]
    assert any("job video: only 1 ready-now option(s) for cn" in p for p in tools.check(c))


def test_blocked_tools_never_appear_on_the_china_menu():
    ids = [t["id"] for t in tools.menu(load("tools"), "video", "cn")]
    assert "google-meet" not in ids and "zoom" not in ids
    assert {"tencent-meeting", "jitsi-meet", "jitsi-ffmuc"} <= set(ids)
    assert "matrix" not in [t["id"] for t in tools.menu(load("tools"), "text", "cn")]


def test_a_china_claim_is_a_measurement_or_labelled_inconclusive():
    c = cfg()
    c["tools"][0]["china"] = {"works": True}
    assert any("M5" in p for p in tools.check(c))
    assert tools.china_ok({"china": {"ok": 6, "total": 8}}) and not tools.china_ok({"china": {"ok": 5, "total": 8}})


def test_a_dead_open_source_project_fails_the_health_rule():
    c = cfg()
    later = dt.date.fromisoformat(str(c["measured"])) + dt.timedelta(days=400)
    assert any("has not moved" in p for p in tools.check(c, today=later))


def test_every_tool_says_how_its_activity_reaches_the_record():
    c = cfg()
    del c["tools"][2]["record"]
    assert any("M4" in p for p in tools.check(c))


def test_a_meeting_names_a_known_tool():
    hive = load_hive(ROOT / "hives" / "example" / "hive.yml")
    m = copy.deepcopy(next(x for x in hive["meetings"] if x["id"] == "m-2026-10-14"))
    assert summary.check(m, hive) == []
    m["via"] = "some-new-app"
    assert any("not in data/tools.yml" in p for p in summary.check(m, hive))
    assert "via" not in summary.card(m, "example"), "which tool was used stays inside the beehive"
