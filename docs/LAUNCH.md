# Launch readiness: how a live show works, why Dec 5 didn't, and the gate that says NO-GO in time

**One question:** what has to be true, and *proven* true before the day, for a live launch to start on time, reach
everyone (mainland China included) and leave a recording behind?
**This page does NOT answer** how 10ⁿ people meet in small tables ([GATHER.md](GATHER.md)), or which video apps
open in China ([CONNECT.md](CONNECT.md)).

**Run it:** `python -m honeycomb launch runway --start "2026-12-12 17:00" --drive 40` (Mama: when to leave) ·
`python -m honeycomb launch check hives-private/launch.yml` (GO, or every reason not) ·
`python -m honeycomb launch drill --lang zh` (plans A/B/C as sentences to rehearse aloud).
Rules: [`data/launch.yml`](../data/launch.yml) · code: [`honeycomb/launch.py`](../honeycomb/launch.py) · tests:
[`tests/test_launch.py`](../tests/test_launch.py). Real events (names, venues) go in `hives-private/`, never here.

## The picture: a restaurant's opening night

A restaurant opening is not cooking one great dish. It is a chain: the chef is in the kitchen → the gas is on → the
fridge is cold → each cook knows their station → the waiters know the menu → the door opens at 6. If any link breaks,
the night breaks. So good restaurants do three things before opening night: they **cut links** (one ticket system, not
four notepads), they **add slack where the surprises are** (the fish delivery comes at noon, not 5:45), and they **test
every link** (a friends-and-family night in the same kitchen, every cook walks through their station).

| Opening night | Live launch | Handle |
|---|---|---|
| The chef is in the kitchen early | Host at the station 30 min before start | `rules.setup_minutes: 30`; `launch.runway` |
| Delivery at noon, not 5:45 | Leave by the *p90* drive, not the hoped-for one | `travel_p90_factor: 1.5` |
| One ticket system | One control surface during the show | `max_operator_surfaces: 1` |
| Gas and fridge on mains | Fixed station: power + wired or tested network | `host_station: fixed` |
| Each cook walks their station | A live 1:1 of ≥ 60 min with each speaker, ≥ 1 day before | `speaker_interview_minutes: 60` |
| Friends-and-family night | Full dry run, same place and gear, ≥ 1 day before | `dry_run_days_before: 1` |
| The sous-chef can open without the chef | A co-host with producer rights | `co_host_has_producer_rights` · plan B |
| Every guest can get in | A mainland viewer watches live or the same day | `china_paths_ok: [live, same_day]` |

## First principles: why the chain, and why these three moves

1. **A live show succeeds only if every link holds.** With independent links, P(show) = p₁ · p₂ · … · pₙ. Eight links
   at 0.9 each give 0.43; at 0.98 each, 0.85. You cannot get a reliable show by being excellent at one link.
2. **So there are only three levers:** fewer links (n ↓), more reliable links (each pᵢ ↑ by *testing* it), and a
   backup that turns a broken link into a detour (plans B and C: a failure costs minutes, not the show).
3. **Hope is not a measurement.** People budget the time they want, not the time it takes: students in Buehler, Griffin
   & Ross (1994) predicted 34 days for a thesis that took 56 (secondary summary; the planning fallacy). The drive is the
   link with the largest variance, so it gets the biggest slack: budget = planned × 1.5.
4. **A person used as glue is a link with no test.** Four apps (meeting, encoder, YouTube Studio, recorder) joined by a
   human copying signals between them add four links *and* make the host the single point of failure for all of them.
5. **A decision made under stress is a bad decision.** So each backup is written as ONE observable trigger and ONE
   action the day before (`plans` in the data), and rehearsed aloud from memory ≥ 3 times. Mental practice measurably
   helps performance (Driskell, Copper & Moran, *J. Applied Psychology* 1994; replicated by Toth et al.), but a smaller
   effect than physical practice; that is why the dry run is a separate rule.

## Dec 5, 2026: what happened, link by link

| Link | What happened | Rule it breaks (`launch check`) |
|---|---|---|
| Host there | Left at 16:09 for a 57-min drive to a 17:00 start; Mama's leave-by would have been 15:30 | host left 39 min late |
| Power, network | Host on the road; phone battery and signal dropped during the show | station 'car' |
| Speakers | Texts sent; no live 1:1 with any speaker | 5/5 without a 1:1 |
| Plans | None written or rehearsed | A, B, C < 3 times |
| Dry run | A private YouTube test the same afternoon, from a different place than the host | no dry run |
| Surfaces | Google Meet + OBS + YouTube Studio + recorder, glued by hand | 4 surfaces |
| China | Google Meet and YouTube are blocked; the replay was promised for the next day | 'replay_next_day' |
| Co-host | Nobody could open the show without the host | plan B has no driver |
| Platform | The broadcast's **Auto-start was off**, so it needed a manual "Go live". Clicked at 17:11, 17:17 and 17:30 (after a stream restart); it stayed on "Going live…" and never went public. The encoder (on the home Mac) also reconnected 12 times between 17:38 and 18:01 | (not in the gate yet: see below) |

`launch check` on that record (anonymised in `data/launch.yml`) prints **NO-GO with 8 reasons, 0 of 8 checks passed**,
and `tests/test_launch.py` holds it to that. Had it run the day before, every one of those reasons was fixable.

## Plans A, B, C

Generated from `data/launch.yml` by `python -m honeycomb launch drill`; rehearse these aloud, page closed.

- **A · Studio.** When the host is at the fixed station 30 min early and stream health is Excellent at T−15 → one
  studio surface: speakers join by link, it streams to YouTube and WeChat Channels and records every voice.
- **B · Co-host drives.** When the host is not at the station at T−15, or the network drops twice in 5 min → the named
  co-host (producer rights, already in the studio) opens on time from the same script; the host joins as a guest by phone.
- **C · Record now, release tonight.** When the platform is stuck (no LIVE 5 min after Go live) or there is no stable
  network anywhere → keep talking, record on every device, post the replay the same night with Chinese subtitles.

## 前馈 / feedforward: what changes before the next show

| Move | Lever | Owner |
|---|---|---|
| `launch runway` at T−7 days; Mama's four nudges (T−24 h, T−3 h, T−30 min, leave now) put in the calendar | slack | agent |
| `launch check hives-private/launch.yml` at T−24 h must print GO, or the show moves to plan C by decision, not by accident | test | agent runs, host decides |
| Turn **Auto-start on** for every scheduled broadcast, so stream data alone takes it live: no click, no background-tab hang | fewer links | agent |
| One studio surface replaces meeting + encoder + Studio + recorder; which one is decided by the dry run, measured, not by reputation | fewer links | agent proposes, host evaluates |
| A WeChat Channels (视频号) live or same-evening replay for mainland viewers, probed from China | China link | agent |
| Wired network at the station plus a second uplink; every device on mains | reliability | host |
| Each speaker: a 60-min 1:1 (story arc, the one sentence they must land, timing, their camera and sound) | test | host |
| The recording is subtitled and cut the same night (`whisper` → `ffmpeg`), so plan C is a real plan | backup | agent |

**Seen coming:** the next show has new speakers (1:1 coverage resets to 0), a new place (the dry run resets), and a
new platform setting (Auto-start must be re-checked per broadcast).
**Tripwire (a feedback rule written in advance):** if `launch check` is not GO at T−24 h, the host chooses there and
then: fix the named links by T−3 h, or announce plan C. Never "we'll see on the day".

## Core-team 1:1s: two seats per leader

The Dec 5 team were all people able to lead something, and the links still had no owners. So the speaker 1:1 for a
core-team member is a conversation between peers that ends with **two seats**: the cell or venture they would lead
(the vision), and **one link of the next show they carry themselves** (said as "When ___ happens, I ___", then again from
memory, which is the first of the `plan_rehearsals`). Shape: three short Q&A rounds by text or voice (why you said yes ·
your disadvantage-into-leverage story · the slot), then 90 minutes in five blocks (give first 10 · story 25 · what you
know 20 · two seats 20 · ready check 15). Each person's record lives in `hives-private/team/<id>.yml` (never in this
repo); a `seat.link` of `speaker` becomes a `speakers[]` row with `interview_minutes`, and a co-host who said the seat
back sets `co_host_has_producer_rights` once the studio role is granted. Mainland-China members talk by WeChat video,
never a Google Meet link.

## What this gate cannot see

Whether a story is good (only that the 1:1 happened), whether the network will hold (only that it was tested), and
platform-side failures such as Dec 5's stuck "Going live…", which is handled by Auto-start and plan C, not predicted.
