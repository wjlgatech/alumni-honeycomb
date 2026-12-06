# Status board

_Updated 2026-12-06._

| | |
|---|---|
| ✅ done | Launch post-mortem (2026-12-06): `launch runway|check|drill` gate, docs/LAUNCH.md; Dec 5 = NO-GO 0/8 in hindsight. The YouTube broadcast never went public (stuck "Going live…"). Gather by tables (2026-11-30): https://futuremake.io/honeycomb/gather.html, 10ⁿ events from tables of ≤10, one downloadable offline page, real-browser gate `make e2e`; docs/GATHER.md. Connection menu (2026-11-30): 19 tools run by others, measured from mainland China, gated M1–M5; every meeting lands in one record (`meetings[]`, `via:`); docs/CONNECT.md. Sign-up form asks a separate data consent, enforced server-side (agentic-portfolio #585), verified live in a browser and by API (2026-11-26). Real sign-ups for Dec 5: 1 (owner GET, 2026-11-26). Pre-launch 1:1 kit (docs/DISCOVERY.md, `discovery plan/tally/card`, private files staged in `hives-private/discovery/`). Federation sync (clock, heartbeat feeds, charter 1.1.0, learning cards, `learn`, ripe drafts; docs/FEDERATION.md). Public address https://futuremake.io/honeycomb (reachable from China). v0.1: charter + honeycomb model + rules engine + federation hash/vote + compass + site (中文 first, three levels) + docs + gates |
| 🔄 doing | **Core-team 1:1s, one week (Paul, 2026-12-06):** six 90-min peer conversations Wed Dec 9 – Sun Dec 13, in Paul's order, three short Q&A rounds each (round 1 rode in the calendar invite; guests can move their own slot, 7 AM–10 PM Pacific). Each asks two seats: the cell they would lead, and one link of the next show they carry. 5/6 invites sent 2026-12-06; mainland China slots are WeChat video. Records: `hives-private/team/<id>.yml` (private). Fallback slots Dec 14–15. **First hive candidate: Georgia Tech** (Paul's direction 2026-11-27): an in-person talk with a three-generation Georgia Tech alumni family on Nov 27, proposing a student CEO (2nd-year ISyE) and a sibling co-organizer, with Paul as advisor. 中大 and Yale circles come next. 1:1s, Nov 27 – Dec 4. Mid-point tally Wed 12-02 (`make discover`); final 12-04. 12X = 12 committed seats |
| ⏭ next (mine) | Write each person's round 2 from their round-1 answer the day it arrives; round 3 (time, app, consent) the day before; cards within 24 h of each talk; `launch check` after each. Then: Run the tally on each write-up; apply fired rules (R1–R5) to `data/events.yml` by 12-03. Then: Port the first real hive file template into a one-page fillable form for operators, if the first operator asks for it |
| ✋ yours | **One missing contact:** the sixth core-team member's email (no record found), or send his round 1 by WeChat yourself. **Direction (Dec 5):** Google Meet measured 0/8 from mainland China (the page already tells mainland guests they need a connection that reaches Google). Recommended: add a Tencent Meeting / VooV backup room for mainland guests. **Eval:** one 5-minute cross-border test call (you + one mainland friend) on Tencent Meeting, so `call_tested` can turn true. **Direction:** fill `hives-private/discovery/people.yml` with 10–15 real people (pseudonyms) and send 8 invitations (draft in docs/DISCOVERY.md); decide whether the closing prayer leaves the public meeting (research: Measures 2022 Art. 6/17). **Direction:** who operates the first hive (D-FIRST-HIVE) and sits on the founding council (D-COUNCIL). **Eval:** open https://futuremake.io/honeycomb inside WeChat on a mainland phone |

## Mainland reachability (measured)

| URL | OK | |
|---|---|---|
| https://alumni-honeycomb.vercel.app | 0/6 | DNS-poisoned |
| https://wjlgatech.github.io/alumni-honeycomb | 8/8 | backup mirror |
| https://futuremake.io/honeycomb | see `make china` | **share this one, with everyone** |

Details and the durable fix: `docs/CHINA-ACCESS.md`. Re-run: `make china`.
