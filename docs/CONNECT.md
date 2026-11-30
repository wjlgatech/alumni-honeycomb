# Connect: how alumni meet, talk and keep a record, on tools other people run · 连接

**One question:** how do alumni in one school, and across schools, find each other, talk (text, video, AI-assisted
meetings) and keep a record of every group activity, while (a) private things stay private, (b) collaboration is
as wide as possible, and (c) the network maintains almost nothing?
**This page does NOT answer** what may leave a meeting (the Release Agreement, [TOOLKIT.md](TOOLKIT.md)), how feeds
travel between beehives ([SCALE.md](SCALE.md)), or how a member proves who they are ([MEMBERSHIP.md](MEMBERSHIP.md)).

**Honest status:** the menu, its gate and the `via` field are **built**. 0 real honeycombs have used it yet. No real call
has been tested across the border on any of these tools (every row says `call_tested: false`).

## The picture: a food court, one recipe book

A food court has many stalls, and the mall doesn't cook in any of them. Each stall runs its own stove: one fries, one
steams, some are big chains, one is run by volunteers. The mall owns three things only: the **floor plan** (which stalls
are open, and which ones a guest from Beijing can actually reach), the **recipe card format** every stall must hand in,
and the **health inspector** who checks a card before it is pinned on the public board. A guest eats wherever they like.
The mall keeps no stove, so no stove can break on it.

| Food court | Honeycomb | Exact handle |
|---|---|---|
| A stall someone else runs | A tool run by a vendor, a community, the member's own laptop, or a beehive that wants it | `tools[].hosting`: `vendor` · `community` · `device` · `hive` |
| The floor plan, with "reachable from Beijing" marked | The connection menu, with measured mainland reach | `data/tools.yml`; `python -m honeycomb tools menu --job video --region cn` |
| "This stall is closed to Beijing guests" | Blocked: 0/8 mainland probes while 200 from the US | `china: {ok: 0, total: 8, blocked: true}` |
| The recipe card every stall hands in | One activity record, whatever tool held the meeting | a `meetings[]` entry in the hive file, with `via: <tool id>` |
| The health inspector | The Release Agreement check | `summary.check` (names, contacts, sensitive topics, approvals; `via` must be a known tool) |
| The public board | Released summaries in digests and signed feeds | `summary.released`, `summary.digest`, `feed.summaries` |
| "The mall cooks nothing" | We maintain 4 things, no servers | `we_maintain:` in `data/tools.yml`; gate M1 |

## How alumni connect, at each size

```mermaid
flowchart LR
  subgraph cell["Honeycomb (about 10 people)"]
    T["Text: WeChat · Zulip"] --> V["Video: Tencent Meeting · Jitsi"]
    V --> N["AI notes, a DRAFT:<br/>Meetily · whisper.cpp · Tencent/Feishu minutes"]
  end
  N --> R["One record:<br/>meetings[] in the hive file (via: tool)"]
  R --> C{"summary.check<br/>+ everyone approves"}
  C -->|cell / hive tier| D["Beehive digest<br/>(≤5 items a week, by tags)"]
  C -->|federation tier| F["Signed feed<br/>to other beehives"]
  D -.->|ask meets offer| I["Double opt-in intro<br/>(steward to steward)"]
  F -.-> I
```

1. **Inside a honeycomb (about 10 people who already know each other).** Use the group chat they already use. In
   mainland China that is WeChat. Elsewhere it's whatever the group picks; Zulip if they want an open-source one.
   Video goes on a tool every member can reach (next section). Nothing is built here.
2. **Inside a beehive (one school, up to tens of thousands).** People do not browse each other. Each honeycomb's
   released summaries carry tags; a member follows a few tags and sees at most 5 items a week (`summary digest`). An
   *ask* in one honeycomb meets an *offer* in another, and a steward proposes the introduction, which happens only if
   both say yes. A slow, searchable place for the beehive's long memory is optional: Discourse, or a private
   GitHub/Gitee repo with Discussions.
3. **Across beehives (Georgia Tech ↔ Yale ↔ 中大).** People never cross; only summaries released to the `federation`
   tier cross, inside the beehive's signed feed. Help crosses steward to steward ([SCALE.md](SCALE.md)).
4. **AI-assisted meetings.** Any AI note-taker (Meetily on the CEO's laptop, whisper.cpp offline, Tencent/Feishu
   minutes, the room recorder at futuremake.io/honeycomb/room.html) produces a **draft**. Recording needs everyone's
   yes first. Audio and transcript stay with the meeting. Only the work (purpose, decisions, next steps, what was
   learned, tags) becomes the record, and it leaves only after `summary.check` passes and everyone approves.

## The video rule, measured: everyone in the meeting must be able to reach the tool

Mainland China blocks some of the most familiar tools. We measured it on 2026-11-30 (8 mainland probes per URL, and the
same URL from the US so "blocked" is told apart from "redirects"):

- **Blocked:** Google Meet (0/8, 200 from the US), Element/Matrix (0/8, and matrix.org's API 0/8), Rocket.Chat's
  open server, Mastodon, Signal, Hugging Face.
- **Reachable:** Tencent Meeting / VooV, meet.jit.si, meet.ffmuc.net, Zulip's own server, Discourse, Mattermost's
  community server, CryptPad (cryptpad.fr), Tencent Docs, Feishu, Gitee, WeChat; GitHub 7/8.
- **Inconclusive** (redirects or down from the US too): Zoom, BigBlueButton's demo, Zulip Cloud addresses, Nextcloud Talk.

So a meeting with mainland members goes on Tencent Meeting (VooV abroad) or Jitsi. A page that loads is not a call that
connects. Before the first cross-border meeting, one 5-minute test call per tool sets `call_tested: true`.

This changes one earlier recommendation. [TOOLKIT.md](TOOLKIT.md) named Matrix/Element for chat. Matrix is blocked in
mainland China, so it stays on the menu only for circles outside China.

## The menu

The selection rule is **credible and run by someone else**:
- **Credible:** an OSI license, an active upstream (pushed in the last 365 days), a known operator; or a proprietary tool that the members already use.
- **Run by someone else:** vendor, community, the member's own device, or a beehive that chooses to self-host it. Never us.

The four things we do maintain are small and are code: the record format (`meetings[]`), the Release Agreement check
(`honeycomb/summary.py`), the signed feed (`honeycomb/feed.py`, `honeycomb/sign.py`) and this menu with its gate
(`honeycomb/tools.py`).

<!-- GENERATED by `python -m honeycomb tools table` from data/tools.yml; do not edit -->
| Tool | Jobs | Open source | Who runs the server | Mainland China | Elsewhere |
|---|---|---|---|---|---|
| WeChat groups · 微信群 | text | no | vendor: Tencent | ✅ 8/8 | ✅ |
| Zulip | text | Apache-2.0 | vendor: Kandra Labs (Zulip Cloud; education and non-profit communities can apply for a sponsored plan); or a hive self-hosts | ✅ 8/8 | ✅ |
| Discourse | text, keep | GPL-2.0 | vendor: Civilized Discourse Construction Kit (paid hosting); or a hive self-hosts | ✅ 8/8 | ✅ |
| Mattermost | text | AGPL-3.0 (server) + Apache-2.0 (parts) | hive: a hive that self-hosts it | ✅ 8/8 | ✅ |
| Matrix / Element | text | AGPL-3.0 | community: matrix.org Foundation (matrix.org) and many public servers | ⛔ 0/8 | ✅ |
| GitHub Discussions (a private repo per hive) | text, keep | no | vendor: GitHub (Microsoft) | ✅ 7/8 | ✅ |
| Tencent Meeting · 腾讯会议 / VooV Meeting | video, notes | no | vendor: Tencent | ✅ 8/8 | ✅ |
| Jitsi Meet (meet.jit.si) | video | Apache-2.0 | vendor: 8x8 (free public instance) | ✅ 8/8 | ✅ |
| Jitsi Meet (meet.ffmuc.net, Freifunk München) | video | Apache-2.0 | community: Freifunk München e.V. (volunteer non-profit) | ✅ 8/8 | ✅ |
| Google Meet | video, notes | no | vendor: Google | ⛔ 0/8 | ✅ |
| Zoom | video, notes | no | vendor: Zoom | ❓ inconclusive | ✅ |
| BigBlueButton | video | LGPL-3.0 | hive: a hive or school that already runs it (often in a university LMS) | ❓ inconclusive | ✅ |
| Meetily | notes | MIT | device: the CEO's own laptop (macOS / Windows); transcription with Whisper or Parakeet, summary with a local model | ✅ 7/8 | ✅ |
| whisper.cpp | notes | MIT | device: the CEO's own computer, offline | ✅ 7/8 | ✅ |
| Feishu Minutes · 飞书妙记 | notes, write | no | vendor: ByteDance | ✅ 8/8 | — |
| Vexa (meeting bot + transcription API) | notes | Apache-2.0 | hive: a hive that wants a bot in its calls | ❓ inconclusive | ✅ |
| CryptPad (cryptpad.fr) | write | AGPL-3.0 | community: the CryptPad team (cryptpad.fr, free tier) | ✅ 8/8 | ✅ |
| Tencent Docs · 腾讯文档 | write | no | vendor: Tencent | ✅ 8/8 | ✅ |
| Gitee (a private repo per hive) | keep | no | vendor: OSChina | ✅ 8/8 | ✅ |

Measured 2026-11-30 (Globalping, 8 mainland probes per URL; `python3 scripts/china_probe.py <url>`).
<!-- END GENERATED -->

## The rules, as code (`honeycomb/tools.py`, run by `make check`)

| Rule | What fails | Test |
|---|---|---|
| M1 we never host a tool | `hosted_by` names us, or `hosting` is not vendor/community/device/hive | `test_we_never_host_a_tool` |
| M2 always a choice | a job with < 2 ready-now options reachable from mainland China, or < 2 elsewhere | `test_every_job_needs_two_ready_options_in_china_and_elsewhere` |
| M3 credible open source | open source without license, upstream, or a push in 365 days | `test_a_dead_open_source_project_fails_the_health_rule` |
| M4 nothing lives only in a vendor | a tool with no `record:` path into `meetings[]` | `test_every_tool_says_how_its_activity_reaches_the_record` |
| M5 China is a number | a China claim that is neither `ok/total` nor labelled inconclusive with a note | `test_a_china_claim_is_a_measurement_or_labelled_inconclusive` |
| Record names its tool | a meeting with `via:` not in the menu; `via` never leaves the beehive | `test_a_meeting_names_a_known_tool` |

Add a tool: one entry in `data/tools.yml` with its probe (`python3 scripts/china_probe.py <url>`), then
`python -m honeycomb tools table` and `make check`.

## The 12X, defined so it can fail

| Measure | Target | Measured by |
|---|---|---|
| Servers the network maintains | 0 | M1, `tools check` |
| Ready-now options per job, mainland and elsewhere | ≥ 2 each | M2 |
| Meetings whose record exists only inside a vendor | 0 | every real `meetings[]` entry carries `via`; M4 |
| Cross-border test calls passed before the first mixed meeting | ≥ 2 tools | `call_tested: true` rows (eval: a founder on each side) |

## What this cannot see

- **A probe loads a page; it does not hold a call.** Audio and video use other ports and relays. Only a real call shows it works.
- **Reach changes.** The measurement is dated. Re-probe before a big meeting.
- **A vendor's terms.** Tencent and Feishu keep data on their servers in China; Google and Zoom keep it abroad. What goes in
  a vendor chat is the member's choice; what becomes the record is gated by `summary.check`.

## Research (read 2026-11-30)

| Fact | Source |
|---|---|
| Mainland reach of each URL in the menu | Globalping HTTP probes, `country: CN`, 8 per URL, 2026-11-30 (`scripts/china_probe.py`) |
| Licenses, stars, last push | GitHub API, 2026-11-30 (`gh api repos/<owner>/<repo>`) |
| Element was blocked in China (2020), India and Russia; WanChat is a China-adapted Element X fork | binwang.me (2020); element.io blog; matrix.org ecosystem page |
| Meetily: MIT, local Whisper/Parakeet transcription + local LLM summary, macOS/Windows | github.com/Zackriya-Solutions/meetily |
| Vexa: Apache-2.0 self-hosted meeting bot; Jitsi support not yet validated live | github.com/Vexa-ai/vexa |
| Jitsi Apache-2.0, small deployment on a $10–20/month VPS; BigBlueButton LGPL-3.0, about 16 GB RAM in production; LiveKit is a toolkit, not an app | ossalt.com, selfhosting.sh (2026 guides; vendor-adjacent, figures unverified) |
| Discourse suits slow long-lived communities; Zulip's topics organise busy chat; only Matrix federates | selfhosting.sh, dev.to/selfhostingsh comparisons |
