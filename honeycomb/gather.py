"""Gather: start a social event of 10^n people from one atom (a table of ≤10) and close its loop (data/gather.yml).

  plan(n, cfg)        people, tables, the coordination layers (hosts, stewards, …) and what everyone shares
  next_size(r)        how many people the next event can hold, from the table records' hosts_next counts
  check(cfg)          why the design breaks its own rules (agenda ≠ atom minutes, a tool off the menu, …)
  payload()           everything web/gather.html needs, inlined so the page works as ONE downloaded file
  sync(check_only)    write payload() into web/gather.html between its markers, or report drift

The page never sends anything: the record leaves the table as a file or copied text the host gives to a steward,
who runs `python -m honeycomb summary check` on it (names cannot be checked in the browser: it has no roster).
"""

from __future__ import annotations

import json
from typing import Any

from . import summary, tools
from .data import ROOT, load

PAGE = ROOT / "web" / "gather.html"
BEGIN, END = '<script id="D" type="application/json">', "</script><!-- /D -->"


def plan(n: int, cfg: dict[str, Any] | None = None) -> dict[str, Any]:
    """The shape of a 10^n event: tables of ≤10 on one clock, one coordinator per `span` people below."""
    cfg = cfg or load("gather")
    if n < 1:
        raise ValueError("n starts at 1 (10 people)")
    span = cfg["span"]
    layers = [span ** k for k in range(n - 1, -1, -1)]          # hosts, stewards, …, 1 lead
    shared = [p for p in cfg["plenary"] if p["from_n"] <= n][-1]
    return {"n": n, "people": span ** n, "tables": layers[0], "layers": layers,
            "organisers": sum(layers), "plenary": shared["id"]}


def next_size(hosts_next: int, span: int = 10) -> int:
    """Each volunteer host brings a table of `span`: the compounding step."""
    return max(0, hosts_next) * span


def check(cfg: dict[str, Any] | None = None) -> list[str]:
    """Every way gather.yml breaks its own rules."""
    cfg = cfg or load("gather")
    out = []
    total = sum(a["min"] for a in cfg["agenda"])
    if total != cfg["atom"]["minutes"]:
        out.append(f"agenda is {total} minutes; the atom is {cfg['atom']['minutes']}")
    if cfg["atom"]["max_people"] > cfg["span"]:
        out.append("a table is larger than one coordinator's span")
    allowed = {"date", "event", "via", *summary.PUBLIC_KEYS}
    out += [f"record field {f} is not a summary field" for f in cfg["record"]["fields"] if f not in allowed]
    menu = load("tools")
    for region in cfg["regions"]:
        if len(tools.menu(menu, "video", region)) < 2:
            out.append(f"fewer than 2 video tools for {region}")
    if [p["from_n"] for p in cfg["plenary"]] != sorted(p["from_n"] for p in cfg["plenary"]) or cfg["plenary"][0]["from_n"] != 1:
        out.append("plenary rows must start at n=1 and rise")
    return out


def _tool_row(t: dict[str, Any]) -> dict[str, Any]:
    """The few fields the page shows for one video tool, with its China probe as text."""
    keep = ("id", "name", "hosting", "open_source", "caveat")
    return {**{k: t.get(k) for k in keep}, "china": tools._china_cell(t)}


def payload() -> dict[str, Any]:
    """The page's data: the design, the video menu per region, the release lint patterns, the next event."""
    menu = load("tools")
    ev = load("events")["events"][0]
    return {"gather": load("gather"),
            "video": {r: [_tool_row(t) for t in tools.menu(menu, "video", r)] for r in load("gather")["regions"]},
            "measured": str(menu["measured"]),
            "lint": {"email": summary.EMAIL.pattern, "phone": summary.PHONE.pattern, "sensitive": summary.SENSITIVE.pattern},
            "next_event": {k: str(ev[k]) for k in ("id", "start_utc", "zh", "en")}}


def sync(check_only: bool = False) -> bool:
    """Inline payload() into web/gather.html; return True if it was already current."""
    html = PAGE.read_text(encoding="utf-8")
    head, rest = html.split(BEGIN, 1)
    _, tail = rest.split(END, 1)
    data = json.dumps(payload(), ensure_ascii=False, sort_keys=True, default=str).replace("</", "<\\/")
    new = f"{head}{BEGIN}{data}{END}{tail}"
    if new == html:
        return True
    if not check_only:
        PAGE.write_text(new, encoding="utf-8")
    return False
