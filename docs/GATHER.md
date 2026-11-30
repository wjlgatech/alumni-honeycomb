# Gather by tables: the smallest UI that starts an event of 10ⁿ people and closes its loop · 一桌一桌聚起来

**One question:** what is the least interface that lets anyone start a social event of 10, 100, 1,000, 10,000 or
100,000 people, anywhere (mainland China included), and make each event feed the next one, so the network compounds?
**This page does NOT answer** which tools exist and which ones China can reach ([CONNECT.md](CONNECT.md)), what may
leave a meeting ([TOOLKIT.md](TOOLKIT.md)), or how records travel between schools ([SCALE.md](SCALE.md)).

**Live:** https://futuremake.io/honeycomb/gather.html (linked from https://futuremake.io/honeycomb). One file:
the **下载本页 / Download this page** button saves it, and the saved file works offline.
**Honest status:** built and tested in a real browser; 0 real events have used it yet.

## The picture: a dumpling night that becomes a national dinner

One family makes dumplings at one table: ten people, one pot, one conversation. A hundred people do not crowd around
one pot; they set ten tables, each with its own pot, and start when the same bell rings. A hundred thousand people are
ten thousand tables on one clock. Nobody needs a hall: each table cooks in its own kitchen. At the end each table
writes the one recipe card it learned, with no cook's name on it, and asks: *who will host a table next time?* If
everyone says yes, next month is ten times bigger.

| Dumpling night | Gather | Exact handle |
|---|---|---|
| One table, one pot, ≤10 people | **The atom**: a table of 4–10 in its own call | `atom` in `data/gather.yml` |
| Its own kitchen | A video tool everyone at that table can reach | `video[cn|world]` from `data/tools.yml` (Google Meet never offered to a China table) |
| The same bell | One start time, shown in Beijing / Pacific / Eastern | host card, step 2 |
| The way the evening runs | 40 minutes: alone → pairs → fours → all → record → next | `agenda` (1-2-4-All), step 3 timer |
| The recipe card, no names | The table record | step 4 → a `meetings[]` entry (`via`, `hosts_next`), checked by `summary.check` |
| "Who hosts next time?" | The compounding step | `hosts_next` × 10 = next round's size (`gather.next_size`) |
| A head cook per ten tables | One coordinator per 10 people below | `span: 10`; `gather.plan(n)["layers"]` |

## The four steps on the page

| Step | What the host does | What it guarantees | Handle |
|---|---|---|---|
| 1 · Pick 10ⁿ | Taps 10 … 1,000,000 | People, tables, coordinators, and what is shared at that size | `gather.plan(n)`; JS `plan()` (same arithmetic, e2e-checked) |
| 2 · Host card | Writes the question, the time, where the table is; picks a tool | Only tools the whole table can reach; the meeting link never leaves the phone | `D.video`, `#invite` |
| 3 · Run 40 minutes | Presses Start | Each step gets its minutes; fits Tencent Meeting's free 40-minute limit | `agenda` sums to `atom.minutes` (`gather.check`) |
| 4 · Record + next | The table writes and approves; the host downloads or copies | No download while it has a phone/email/sensitive topic, or until "everyone approved" is ticked | browser lint = `summary.EMAIL/PHONE/SENSITIVE` (parity test) |

What everyone shares grows with n: nothing at 10ⁱ (one table); a 5-minute open and close in one ≤100-person call at
10² ; from 10³ up, **no shared call at all**: tables start on the clock and play the same 3-minute opening video, and
the close is the records coming back. A room of 10,000 cannot hold a conversation, and no free tool holds it anyway.

## The closed loop

```mermaid
flowchart LR
  A["Host card<br/>(step 2)"] --> B["40-minute table<br/>(step 3)"]
  B --> C["Record, approved by all<br/>(step 4, no names)"]
  C --> D["Circle steward:<br/>summary check"]
  D --> E["Weekly digest<br/>+ signed feed"]
  E -->|"open question → next event's question"| A
  C -->|"hosts_next × 10"| F["Next event size"]
  F --> A
```

The page itself sends nothing: no server, no account, no tracking. The record leaves the table as a file or pasted
text (WeChat is fine), and the steward's `python -m honeycomb summary check` is the gate. That keeps our maintenance at
zero servers ([CONNECT.md](CONNECT.md) M1) and keeps names inside the table.

## The 10X, defined so it can fail

| Measure | Target | How it is measured |
|---|---|---|
| Time from opening the page to a sendable invitation | ≤ 2 minutes | e2e journey (steps 1–2), then one real host |
| Records with a name, phone or email that reach a steward | 0 | step-4 lint + `summary.check` |
| Growth factor per round = Σ`hosts_next` × 10 ÷ people | ≥ 2 by the third event | the stewards' tallies of returned records |
| Tables that start on a tool someone could not reach | 0 | the China menu never lists a blocked tool (`test_china_tables_are_never_offered_a_blocked_tool`) |

**Tripwire:** if the first two events return Σ`hosts_next` < 10% of attendance, stop scaling and ask the hosts what
stopped them. The ×10 ladder is an upper bound, not a forecast.

## Tested before release

- `make check`: the plan for n = 1…5, the design rules (a planted 45-minute agenda fails), the page holds only inline
  code and current data (drift), the China menu, the index link, and the lint in Python and Node on the same golden strings.
- `make e2e` (real Chrome, desktop 1280 px and phones 390/360 px, 中文 and English, a fake clock): no sideways scroll,
  the ladder numbers, the menus, Beijing 09:00 for Sat 5 PM Pacific, copy, the full 40 minutes, a phone number blocks
  the download, no approval blocks it, **the downloaded record passes the Python `summary.check`**, the language switch keeps the chosen
  tool, the downloaded page works offline from a file, the index link navigates, zero console errors.

## Research (read 2026-11-30)

| Fact | Source |
|---|---|
| 1-2-4-All: alone, pairs, fours, all; works for a group of any size; about 12 minutes | liberatingstructures.com/1-2-4-all; Verwijs (Medium) |
| World Café: small tables in timed rounds, a host stays to carry ideas; used for dozens to hundreds | your.wa.gov World Café guide; a review of 152 events, 4,985+ participants |
| Tencent Meeting free tier: up to 100 people (since April 2023); 40-minute meetings announced Oct 2024 | donews.com; a V2EX thread (Nov 2025, user report) |
| No free tool tested holds 10⁴ people in one room; reach from mainland China per tool | docs/CONNECT.md, probes 2026-11-30 |
| Dunbar's layers ≈ 5 / 15 / 50 / 150 (why tables stay ≤10 and coordinators look after about 10) | Zhou, Sornette, Hill & Dunbar, Proc R Soc B (2005) |

**What this cannot see:** whether a table's conversation was good (only that it produced a record), and whether a
"yes, I'll host" turns into a hosted table (only the next round's records show it).
