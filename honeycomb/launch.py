"""Launch readiness ("Mama"): plan backwards from the start, and say NO-GO until every link has been tested.

  runway(start, drive_minutes, rules)  when to leave, when to arrive, and when Mama nudges (all from the start time)
  check(event, rules)                  every reason this event is not ready; [] means GO
  drill(cfg, lang)                     plans A/B/C and the edge cases as sentences to rehearse aloud, from memory

The idea, from first principles: a live show is a chain (host there → power → network → studio → platforms →
viewers, plus every speaker ready), and the show works only if every link holds, so the chance of success is the
product of the links. Three moves raise a product: remove links (one studio surface, not four apps), add slack where
the variance is (travel: budget the 90th-percentile drive, not the hoped-for one), and test each link before the
day (a 1:1 with each speaker, a dry run at the same place, plans rehearsed). Data: data/launch.yml; story: docs/LAUNCH.md.
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from .data import load

FMT = "%Y-%m-%d %H:%M"


def _at(text: str) -> datetime:
    """Parse 'YYYY-MM-DD HH:MM' (local time of the event)."""
    return datetime.strptime(text, FMT)


def runway(start: str, drive_minutes: float, rules: dict[str, Any] | None = None) -> dict[str, Any]:
    """Work backwards from `start`: arrive `setup_minutes` early, budget the p90 drive, nudge before leaving."""
    rules = rules or load("launch")["rules"]
    t0 = _at(start)
    arrive = t0 - timedelta(minutes=rules["setup_minutes"])
    budget = round(drive_minutes * rules["travel_p90_factor"])
    leave = arrive - timedelta(minutes=budget)
    alarms = [(leave - timedelta(minutes=m)).strftime(FMT) for m in rules["alarm_minutes_before_leave"]]
    return {"start": start, "arrive_by": arrive.strftime(FMT), "drive_budget_minutes": budget,
            "leave_by": leave.strftime(FMT), "alarms": alarms}


def _travel(event: dict[str, Any], rules: dict[str, Any]) -> list[str]:
    """Did the host leave early enough for the budgeted drive plus setup?"""
    if "host_left" not in event:
        return []
    plan = runway(event["start"], event["drive_minutes_planned"], rules)
    late = (_at(event["host_left"]) - _at(plan["leave_by"])).total_seconds() / 60
    return [f"host left {late:.0f} min after Mama's leave-by {plan['leave_by'][-5:]}"] if late > 0 else []


def _speakers(event: dict[str, Any], rules: dict[str, Any]) -> list[str]:
    """Every speaker had a live 1:1 of at least `speaker_interview_minutes`."""
    need = rules["speaker_interview_minutes"]
    short = [s["role"] for s in event.get("speakers", []) if s.get("interview_minutes", 0) < need]
    return [f"{len(short)}/{len(event['speakers'])} speakers without a {need}-min 1:1: {', '.join(short)}"] if short else []


def _rehearsed(event: dict[str, Any], cfg: dict[str, Any]) -> list[str]:
    """Each plan said aloud from memory at least `plan_rehearsals` times."""
    need, done = cfg["rules"]["plan_rehearsals"], event.get("plan_rehearsals", {})
    weak = [p["id"] for p in cfg["plans"] if done.get(p["id"], 0) < need]
    return [f"plans {', '.join(weak)} rehearsed fewer than {need} times"] if weak else []


def _station(event: dict[str, Any], rules: dict[str, Any]) -> list[str]:
    """Fixed station, a dry run, one surface, a China path and a co-host who can open the show."""
    out = []
    if event.get("host_station") != rules["host_station"]:
        out.append(f"host station is '{event.get('host_station')}', not {rules['host_station']} (power and network)")
    if event.get("dry_run_days_before", 0) < rules["dry_run_days_before"]:
        out.append("no full dry run at the same place with the same gear a day before")
    surfaces = event.get("operator_surfaces", [])
    if len(surfaces) > rules["max_operator_surfaces"]:
        out.append(f"{len(surfaces)} control surfaces ({', '.join(surfaces)}): a human is the glue")
    if event.get("china_path") not in rules["china_paths_ok"]:
        out.append(f"mainland viewers get '{event.get('china_path')}', not one of {rules['china_paths_ok']}")
    if rules["co_host_has_producer_rights"] and not event.get("co_host_has_producer_rights"):
        out.append("no co-host who can open the show without the host (plan B has no driver)")
    return out


def check(event: dict[str, Any], cfg: dict[str, Any] | None = None) -> list[str]:
    """Every reason `event` is not ready to go live; an empty list means GO."""
    cfg = cfg or load("launch")
    rules = cfg["rules"]
    return _travel(event, rules) + _speakers(event, rules) + _rehearsed(event, cfg) + _station(event, rules)


def drill(cfg: dict[str, Any] | None = None, lang: str = "en") -> list[str]:
    """Plans and edge cases as 'when … I …' sentences: read once, then say them with the page closed."""
    cfg = cfg or load("launch")
    when, then = ("如果", "我就") if lang == "zh" else ("When", "I")
    lines = [f"{p['id']} · {p['name'][lang]}: {when} {p['trigger'][lang]} → {then} {p['action'][lang]}" for p in cfg["plans"]]
    lines += [f"  {s['id']}: {s['watch'][lang]} → {s['plan']}" for s in cfg["scenarios"]]
    return lines


def rules_check(cfg: dict[str, Any] | None = None) -> list[str]:
    """Why the readiness data breaks its own shape (a scenario pointing at a missing plan, a plan with no trigger)."""
    cfg = cfg or load("launch")
    ids = {p["id"] for p in cfg["plans"]}
    out = [f"scenario {s['id']} points at missing plan {s['plan']}" for s in cfg["scenarios"] if s["plan"] not in ids]
    out += [f"plan {p['id']} lacks {k} in en+zh" for p in cfg["plans"] for k in ("name", "trigger", "action")
            if not all(p.get(k, {}).get(lang) for lang in ("en", "zh"))]
    return out
