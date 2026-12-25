# 🐝 Alumni Honeycomb · 校友蜂巢

**Live, everywhere including mainland China:** https://futuremake.io/honeycomb · **📅 First online meeting: Sat Dec 5, 5 PM Pacific / Sun Dec 6, 9 AM Beijing, sign up on the page** (it asks your consent to store the reminder details on a US server; never your faith or a child's details; a `?src=` tag on the link records which article brought you) · backup mirror: https://wjlgatech.github.io/alumni-honeycomb

中文 first, English one tap away · installable on any phone · measured from mainland probes, not assumed ([CHINA-ACCESS](docs/CHINA-ACCESS.md))

> **Every student, every season, is the CEO of something they love, while coaching others and being coached.**
> 每一个学生，每一季都是某件自己热爱之事的 CEO，同时也在辅导别人、被别人辅导。

An open-source kit for an **international alumni ecosystem**. Alumni walk with students before the door
(admission, hiring), through it (professional and leadership growth) and beyond it (jobs and ventures). They walk as
companions in **spirit, mind, heart and strategy**, not only as people who open a door. Each school runs its own
**hive**, and all hives keep one shared **charter**.

Read it in three levels. Stop when you have what you need.

---

## Level 1 · The concept (one minute)

**Why.** Many students we met in China fear that AI will make them obsolete before they start. These were our
schoolmates' children and students at SYSU, Peking, Tsinghua, Fudan, Zhejiang and other universities. We believe
everyone has a calling and worth that no technology changes. AI is an amplifier: one person's unique experience and
conviction, multiplied ×10, ×100 or ×1000, can walk them out of the old script.

**The picture: a honeycomb.** Picture a small kitchen brigade that cooks one dish for one season. One person had the
idea and leads it (the **CEO**). Two or three experienced chefs drop by to guide (the **advisors**, who are alumni). Two
or three teammates cook alongside (the **core**). Two or three newcomers learn by doing (the **apprentices**). Next
season the same person may be an apprentice in a friend's kitchen and an advisor in a third. Over four years of college
that is about **12 seasons**: 12 times coached, many more times coaching others, and 12 things led.

```
        🦉 advisor   🦉 advisor
   🛡 core     👑 CEO     🛡 core          one cell = 1 CEO + 2–3 advisors + 2–3 core + 2–3 apprentices
        🌱 apprentice 🌱 apprentice         one season = 3 months · roles switch between cells
```

**The rule that makes it different:** at any time, you are the CEO of *something* you have a vision and a conviction
for. Roles flow with your stage of growth. None of them is fixed.

---

## Level 2 · The architecture (ten minutes)

Three layers, smallest first:

| Layer | Plain idea | Exact handle |
|---|---|---|
| 🔶 **Cell** | one team, one thing, one season | `cells[]` in a hive file: `ceo`, `advisors`, `core`, `apprentices`, `vision`, `good`, `status` |
| 🐝 **Hive** | one school runs itself | one YAML file per school, `hives-private/<school>.yml` (never committed) |
| 🌐 **Federation** | all hives keep one charter; nobody gives orders | `data/charter.yml` (signed by SHA-256) + `data/federation.yml` (registry, proposals) |

```mermaid
flowchart LR
  C["🌐 Charter<br/>North Star · P1–P8"] -->|hive signs sha256| H["🐝 Hive<br/>one school"]
  H --> X["🔶 Cells<br/>CEO + advisors + core + apprentices"]
  X -->|check-ins → next step<br/>close → evidence| H
  H -->|pulse: numbers only| F["📊 Federation pulse"]
  F -->|2/3 of hives vote| C
```

**Decentralized, without a token.** We keep the ideas of web3 and leave out the chain. The protocol is a file anyone can
fork. Membership is a hash anyone can verify. Each school owns its data. Rule changes need 2/3 of hives, one hive one vote.
Any hive can fork and leave. There is no token: it would be illegal in mainland China, and student data must never sit on
a public ledger. Details: [docs/ARCHITECTURE.md §3](docs/ARCHITECTURE.md), [docs/GOVERNANCE.md](docs/GOVERNANCE.md).

**Many schools, one rhythm: synchronize · harmonize · compound.** Every hive uses the same season clock and publishes a
public feed once a season (its heartbeat). Every feed is signed with the charter's fingerprint. Every closed cell
becomes a learning card (no names), which cells at other schools read before they start and cite in `builds_on`.
When a tag appears in 3+ cards from 2+ schools, the steward drafts a shared playbook, and the hives vote. Research
and handles: [docs/FEDERATION.md](docs/FEDERATION.md).

**The committee empowers; it doesn't command.** One steward per hive sits on the Council. It keeps the charter, trains new
operators, maintains this code and publishes the federation's numbers. It never chooses a hive's members, holds its
roster or charges anything. [docs/GOVERNANCE.md](docs/GOVERNANCE.md)

**Reachable from China.** The page loads nothing from other domains (no foreign fonts, CDNs or analytics; a test enforces it)
and uses relative paths, so the same `web/` folder runs on any host. The origin deploy (`*.vercel.app`) is DNS-poisoned on the
mainland, so the public address is **futuremake.io/honeycomb**: futuremake.io's edge proxies the origin, and the browser only
ever talks to futuremake.io. `make china` measures it from mainland probes: [docs/CHINA-ACCESS.md](docs/CHINA-ACCESS.md).

**The personal first step: the Calling Compass.** Eight questions, two minutes, scored only in your browser. It shows where
you stand in spirit, mind, heart and strategy, then asks you to write one experience others don't have. That sentence may
be what you lead as CEO next season.

---

## Level 3 · For implementers and operators

### Run it

```bash
pip install pyyaml pytest              # the only dependencies
make check                             # data drift · charter rules · federation · tests · quality floor
make demo                              # the site at http://127.0.0.1:8799
make deploy                            # Vercel production + live check
make mirror                            # GitHub Pages mirror (mainland China) + live check
make china                             # measure both URLs from mainland probes (Globalping, free)
python -m honeycomb check   hives/example/hive.yml          # P1–P6 on a hive file; exit 1 on any problem
python -m honeycomb pulse   hives/example/hive.yml          # vital signs + the 10X targets
python -m honeycomb recruit hives/example/hive.yml c-calling-salon   # shortlist for empty seats
python -m honeycomb federation check | hash | pull           # verify / charter fingerprint / merge every feed
python -m honeycomb publish hives/example/hive.yml           # the public feed: numbers, learning cards, open seats
python -m honeycomb learn   hives/example-b/hive.yml c-history-ai   # what other hives already learned
python -m honeycomb compass 3 2 1 1 2 0 3 3                  # score 8 compass answers
```

### A hive file, in one screen

```yaml
hive:     {id, school_zh, school_en, simulated, operator, charter: {version, sha256}}
members:  - {id, name, type: student|alumnus, school, field, languages, age_band, guardian}   # pseudonyms only
seasons:  - {id: 2026-S4, start: 2026-10-01, end: 2026-12-31}
cells:    - {id, season, status: forming|active|closed, ceo, vision, good: "Good: …",
             advisors: [2–3 alumni], core: [2–3], apprentices: [2–3], outcome: {evidence, learned}}
checkins: - {cell, date, dims: [spirit|mind|heart|strategy], next_step}
```

A full simulated example: [`hives/example/hive.yml`](hives/example/hive.yml) (10 people, 4 cells, 2 seasons, 4 role-switchers). Cells also carry `tags: [...]` and, when they build on another cell's learning card, `builds_on: [<hive>/<cell>]`.

### The charter's principles and the code that enforces them

| Principle | Enforced by |
|---|---|
| P1 cell = 1 CEO + 2–3 advisors (alumni) + 2–3 core + 2–3 apprentices, one season | `check.cell_shape` |
| P2 a vision and a `Good:` success criterion before acting | `check.vision_and_good` |
| P3 a closed cell records what was observed | `check.closed_has_evidence` |
| P4 every check-in ends in a written next step | `check.checkin_next_step` |
| P5 at most 3 roles and 1 CEO role per person per season | `check.capacity` |
| P6 guardians for minors, pseudonyms, no contact details | `check.safety` |
| P7 no fees, no selling, no tokens | the Council |
| P8 share learnings, never people: closed cells carry tags + `learned` | `check.closed_shares_learning`, `feed.leaks` |

### The 10X, defined so it can fail

| ID | Measure (`honeycomb/pulse.py`) | Target | Due |
|---|---|---|---|
| T1 | `active_cells` in the first real hive | ≥ 2 | 2026-12-19 |
| T2 | `role_switchers` (2+ different roles held) | ≥ 3 | 2027-03-31 |
| T3 | `hives` registered, non-simulated | ≥ 2 | 2027-06-30 |
| T4 | `cross_hive_builds_on`: a cell builds on another school's learning card | ≥ 1 | 2027-06-30 |

If T1 is below 1 on 2026-12-19: no second school, no feature, no token. Ask the people who stopped why. ([docs/SPEC.md](docs/SPEC.md) §0)

### Before the first meeting: 1:1s with the people others listen to

The first public meeting goes better when the cells already have their first members before anyone joins the call. So before Dec 5 we meet 6–8 people one at a time.
Most of them are **hubs**, people their circle listens to. Two are the actual users, and one is a skeptic who expects it to fail.
**People first, business second.** Each 1:1 is a relationship before it is research: we ask what they are building and give something first. Then we ask only about things that already happened. We record what they *did* at the end, not what they said. Technology does the tallying and never stands in for the meeting.

| Step | Command (real files stay in `hives-private/discovery/`) |
|---|---|
| Whom to meet, with a reason per pick | `python -m honeycomb discovery plan <people.yml>` |
| The bilingual question card to carry in | [docs/DISCOVERY-CARD.md](docs/DISCOVERY-CARD.md) (generated, drift-gated) |
| What we learned, as numbers + which pre-committed rule fires | `python -m honeycomb discovery tally <interviews.yml>` · `make discover` |
| Sign in to the room on this Mac and your phone (30 days) | `make signin`: this Mac's browser opens the room signed in, and a QR signs the phone in |
| One private place to run it all, on the phone: who's next, what to ask them, record the talk (AI drafts the notes, you confirm), live numbers | https://futuremake.io/honeycomb/room.html (owner only; the page holds no names) · `discovery push` sends the snapshot, `discovery pull` brings phone notes back |

The 12X, defined so it can fail: **12 committed seats before Dec 5** (`seats_committed`; walking in cold, the start is about 1).
The guide, the research behind it and the rules: [docs/DISCOVERY.md](docs/DISCOVERY.md).

### At scale: thousands of schools

Each hive signs its public feed with its own key, so any mirror or relay can carry it and anyone can check it came from
that school (`feed.json.sig`, `honeycomb/sign.py`; `federation check` fails on a missing or bad signature). Inside a
hive, people meet through circles of 50–150 and warm, double-opt-in introductions; between hives, only feeds cross,
and introductions go steward to steward. Web3's ideas are kept, its chains and tokens are not: [SCALE.md](docs/SCALE.md).

### Sharing what a meeting taught (without sharing the people)

A honeycomb's CEO can record a meeting (everyone agrees first), but only a short summary of the **work** ever leaves:
decisions, next steps, what was learned, tags. It leaves only when every person in the meeting approves the exact text,
and the checker refuses names, contacts, sensitive topics and unapproved quotes (the Chatham House Rule, plus everyone's
yes). Other honeycombs and beehives follow tags and see at most 5 items a week. `python -m honeycomb summary check|digest`
· rules in `data/release.yml` · design and the CEO's open-source toolkit in [TOOLKIT.md](docs/TOOLKIT.md).

### Gathering: an event of 10ⁿ people, one table at a time

https://futuremake.io/honeycomb/gather.html: any event, 10 people or 100,000, is made of tables of ≤10 that start on
one clock, like a dumpling night that sets ten tables instead of crowding one pot. A 10-year-old or an 85-year-old can
use it without reading anything: three doors (plan · start now · save what we learned), one question per screen, big
buttons, no jargon (gated). It ends by asking *who will host a table next time*, and that is what makes it grow: if 15%
say yes and you start with 5 separate tables, the chain keeps growing 99.3% of the time; below 10% it always dies out
(`python -m honeycomb gather odds --p 0.15 --seeds 5`, `gather pulse <notes.yml>`). One file: save it to a phone and
it works offline. `make e2e` (real-browser gate) · [GATHER.md](docs/GATHER.md).

### Launch kit

https://futuremake.io/honeycomb/launch.html: every launch post, one copy button per platform, plus posters and
12-second vertical videos (`web/launch/`, regenerated by `PLAYWRIGHT=… node scripts/launch_poster.mjs`, which fails if a
poster overflows). Posting stays a human click in each app.

### Launch readiness ("Mama"): NO-GO in time, not on the night

A live show is a chain (host there → power → network → studio → platforms → viewers, plus every speaker ready); it
works only if every link holds. `python -m honeycomb launch runway --start "YYYY-MM-DD HH:MM" --drive MIN` plans
backwards from the start (arrive 30 min early, budget the drive × 1.5, four nudges); `launch check <events.yml>` prints
GO or every broken link (speaker 1:1s ≥ 60 min, plans A/B/C rehearsed ≥ 3×, dry run, one control surface, fixed
station, a same-day path for mainland viewers, a co-host who can open alone); `launch drill` prints the plans as
sentences to rehearse aloud. On the Dec 5 launch record it says NO-GO, 0 of 8 checks passed (`tests/test_launch.py`).
Rules: `data/launch.yml`; story and first principles: [LAUNCH.md](docs/LAUNCH.md). Real events stay in `hives-private/`.

### Talking: many tools, run by others; one record, kept by us

Alumni talk wherever they already are, like guests in a food court choosing any stall. The network runs no stove: it
keeps a measured **menu** of tools others run (`data/tools.yml`), and every meeting, on any tool, becomes one entry in
the hive file (`meetings[]`, `via: <tool>`) that `summary.check` gates. Measured from mainland China (2026-11-30): Tencent
Meeting, Jitsi, WeChat, Zulip, Discourse, CryptPad reachable; **Google Meet and Matrix/Element blocked (0/8)**. A
meeting with mainland members goes on a tool they can reach. `python -m honeycomb tools menu --job video --region cn`
· rules M1–M5 in `honeycomb/tools.py` · full menu and research in [CONNECT.md](docs/CONNECT.md).

### Your member card

Trust grows with the role's risk. Each school claim earns a level (stated · supported · confirmed) from several small proofs:
a school email, a degree registry report, a thesis, classmates who vouch and say how they know you. A student can lead
with no proof. An advisor needs some proof. Working with a minor needs a safety screen, which a diploma never replaces.
Each member also runs their own season loop: purpose, one goal with a "Good:" line, a weekly line, a review.
No passwords: a member signs in with a one-time code to one confirmed contact. Every member is invited by a member, and nothing rewards headcount, so fake cards earn nothing.
`python -m honeycomb member check|card <card.yml>` · rules in `data/membership.yml` · the why and the scenarios in [MEMBERSHIP.md](docs/MEMBERSHIP.md).

### Start a hive at your school

Fork → write `hives-private/<school>.yml` → `check` until green → put `federation hash` in your file → PR one row into
`data/federation.yml`. Full steps: [docs/GOVERNANCE.md](docs/GOVERNANCE.md#how-a-hive-joins).

### A club: a hive with a public face (first one: Yale Greater China Alumni, proposed)

Think of a hive as a kitchen and a **club** as the restaurant's front window: who it serves, what it stands on, how it
starts, written down where anyone can check it. One file per club, `data/clubs/<id>.yml`, is the single source of truth;
`python -m honeycomb club check <file>` refuses it when it breaks a rule, and `club render` writes its page
`docs/clubs/<id>.md` (drift-gated in `make check`). futuremake.io/yale renders a read-only mirror of the same file.

| Rule | What it keeps true | Code |
|---|---|---|
| C1 honest status | a club Yale has not recognized says "(proposed)" / "（筹）" and carries the disclaimer | `club._c1` |
| C2 plain public text | no religious and no political words in anything a reader sees (EN + 中文); each principle's source sits in `root` | `club.lint` |
| C3 neutral | N1–N4: affinity not territory, no campaigns, everyday names, no single side owns it | `club._c3` |
| C4 serve first | the founder is never the president; the founding board spans ≥ 3 places of origin | `club._c4` |
| C5–C6 principles, branches | every principle has plain words, a practice and a handle; season 1 covers research, hi-tech and investment, with an overlap and a newcomer project | `club._c5`, `club._c6` |
| C7 money | the club never pools money or recommends a deal (I1–I3) | `club._c7` |
| C8–C9 can fail, can be recognized | dated target + kill line; the name follows Yale's shared-interest-group rules ("Alumni", never "Club") | `club._c8`, `club._c9` |
| C10 stance | future (who it helps by 2030), history (sourced cards), now (seasons ≤ 92 days) | `club._c10` |
| C11 amplify | every sister group gets an offer before one ask (A1–A3) | `club._c11` |
| C12 the 12-week plan | each week: segment, channel, action, metric, numeric bar; a result only with evidence; registration text approved before it is sent | `club._c12` |
| C13 learn from failure | each failure mode (silence, lurkers, founder bottleneck, event-only, make-work, competing, splitting, no feedback) has a first-principle root, a mechanism, a metric with a bar, and cites sourced evidence (participation inequality, volunteer non-return, foot-in-the-door, the IKEA effect, Ostrom's principles) | `club._c13` |

Run: `python -m honeycomb club check data/clubs/yale-greater-china.yml` · `python -m honeycomb club render [--check]`.
Tests: `tests/test_club.py` plants each violation and expects the check to name it.

### Every icon explains itself; the main page opens in three levels

**The idea.** A picture with no words makes a reader guess. So every icon on every page tells you what it is when you
rest the cursor on it, tab to it with the keyboard, or long-press it on a phone: **one short sentence**, in 中文 or
English to match the page. And the main page opens like a menu with three sizes: **1 · Glance** (what this is and how
to start), **2 · Explain** (how it works), **3 · Everything** (every detail that is there today). Nothing was deleted;
each part is only labelled with the level it belongs to. A starter chip or an old `#details` link that points into a
deeper level raises the level for you.

**The handles.**
- `web/hint-kit.js` shows the hints and runs the levels. It is a **byte-for-byte pinned copy** of agentic-portfolio
  `public/hint-kit.js` (v1.3: adds one-page click-through, a button outside the 1·2·3 switch opens its level in place); never edit it here. Pages load it with `<script src="hint-kit.js" defer></script>`;
  `web/gather.html` inlines it between `<script id="hint-kit">` and `</script><!-- /hint-kit -->` (`make build` writes it,
  `build --check` fails on drift) because that page must work as one downloaded file offline.
- A hint is `data-hint="One sentence."` plus `data-hint-zh="一句话。"` on the element the cursor lands on (the link or
  button, else the icon itself). Pages that switch language keep both sentences in a `<script id="hints"
  type="application/json">` island (`{key: {en, zh}}`) and mark static elements with `data-hint-key="<key>"`;
  `web/index.html` wraps every known emoji in rendered text with its hint (`ic()` + the `EMO` map).
- Levels: one `<div data-levels>` in `web/index.html` with three `<button data-level-tab="1|2|3">`; content marked
  `data-level-min="2"` or `"3"` shows from that level on. Level 1: headline, the honeycomb picture, the starter chips,
  the meeting sign-up and the "host a table" link. Level 2 adds the Calling Compass and the architecture. Level 3 adds
  implementer details and the partner communities. The chosen level is kept in `?level=` / `#L2` and for the visit.
- `web/gather.html` and `web/room.html` carry hints but no level switch: gather already shows one question per screen,
  and the room has its own Glance / Room / Detail zoom.
- Gates: `tests/test_hints.py` (kit hash, kit loaded on every page, 4–30 English words or 8–60 Chinese characters per
  hint, one sentence, both languages per key, exactly three level tabs) runs in `make check`. The real-browser count is
  `node scripts/icon-hint-audit.mjs <url>…` in the agentic-portfolio clone (icons · described · one-sentence · levels).

**Feedback from readers.** Every page also loads `https://futuremake.io/engage/sister.js` with `data-site="honeycomb"`: it counts visits without cookies or identity (Do-Not-Track honoured) and adds a "💬 Something off?" button in the footer (`<div data-page-notes-slot>`) whose notes only the owner reads, at futuremake.io; `tests/test_sister.py` fails if a page drops it.

### Repo map

| Path | What |
|---|---|
| `data/` | the single source of truth (clubs in `data/clubs/`): charter, honeycomb model, federation, strategy, compass, arc, dimensions, boundaries, site |
| `honeycomb/` | the engine: `check`, `pulse`, `recruit`, `federation`, `compass`, `discovery` (pre-launch 1:1s), `member` (member cards), `sign` (signed feeds), `summary` (Release Agreement, digests), `tools` (the connection menu), `club` (clubs C1–C12), `gather` (10ⁿ events), `build`, CLI (`__main__`) |
| `hives/example/`, `hives/example-b/` | two simulated hives (and their public `feed.json`); real hives live in `hives-private/` (gitignored) |
| `federation/index.json` | every feed merged: sync status, learning cards, open seats, ripe drafts (generated, drift-gated) |
| `web/` | the static site; `data.json` is generated from `data/` and drift-gated; `hint-kit.js` is the pinned hover-hint + levels kit |
| `scripts/` | `icons.py` (pure-Python PNGs), `live_check.py` (page + every asset it names must be 200; the page is fetched at the base URL exactly), `publish_mirror.sh`, `china_probe.py`, `score.py` (quality ratchet; floor in `data/quality-floor.json`) |
| `docs/` | [SPEC](docs/SPEC.md) · [ARCHITECTURE](docs/ARCHITECTURE.md) · [GOVERNANCE](docs/GOVERNANCE.md) · [CHINA-ACCESS](docs/CHINA-ACCESS.md) · [FEDERATION](docs/FEDERATION.md) · [DISCOVERY](docs/DISCOVERY.md) · [MEMBERSHIP](docs/MEMBERSHIP.md) · [SCALE](docs/SCALE.md) · [TOOLKIT](docs/TOOLKIT.md) · [CONNECT](docs/CONNECT.md) · [GATHER](docs/GATHER.md) · [STATUS](docs/STATUS.md) |

### Honest edges

- No server, logins or database yet. A hive of 10–50 people runs on one file and a group chat; the app comes when an operator says the file is the bottleneck.
- `recruit` is rule-based (shared language, same field, capacity, role eligibility). It drafts a shortlist; the CEO recruits.
- The example hive is fiction. Its numbers prove the tools run; they are not the 10X.
- A volunteer alumni project. It does not represent any university or company.

Sibling communities, linked from the page: [ALL-IN AI 2027](https://futuremake.io/all-in-ai) · [FM-SC](https://fmsc.futuremake.io/) · [Stanford Eden](https://eden.futuremake.io/) · [the FutureMake Ecosystem](https://futuremake.io/hub/ecosystem).

MIT licensed. Lineage: the loop discipline comes from Stanford Eden's core-team app, and the "each engagement compounds the
next" idea comes from Future Makers Strategic Collab.
