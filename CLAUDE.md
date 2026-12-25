# CLAUDE.md — Alumni Honeycomb

Read `README.md` (three levels), then `docs/SPEC.md` §0 (what we build, what we don't, the 10X). Board: `docs/STATUS.md`.
Public, MIT-licensed repo: never commit a real roster, name, contact detail or anything from `hives-private/`.

## Hard rules
1. **Data is spec.** Charter, model, federation, strategy and compass live in `data/*.yml`. `make build` regenerates
   `web/data.json` (committed; `build --check` in `make check` fails on drift). Never hand-edit `web/data.json`.
2. **The charter is signed by hash.** Any edit to `data/charter.yml` changes `sha256`; it needs a version bump, a ratified
   proposal in `data/federation.yml`, a new `charters[]` row and re-signed hive files. `federation check` enforces it.
3. **Principles are code.** P1–P6 live in `honeycomb/check.py` (one function per principle, listed in `RULES`). A new
   checkable principle gets a `checked:` key in the charter, a function, and a failing-case test.
4. **Privacy.** Real hives live in `hives-private/` (gitignored). Only `pulse` numbers are ever published. Minors need a guardian.
5. **No tokens, no fees, no foreign assets on the page.** P7; `test_site_loads_nothing_from_other_domains` keeps the page China-safe.
   One named exception: `https://futuremake.io/engage/sister.js` (`data-site="honeycomb"`, CN-reachable host).
11. **sister.js joins futuremake.io's beacon + notes; notes are owner-only at futuremake.io.** Every page in `web/` loads it
   once (`tests/test_sister.py`); a page with a footer holds an empty `<div data-page-notes-slot></div>` for the button.
6. **Compass parity.** `web/compass.js` and `honeycomb/compass.py` must agree on every golden case in `data/compass.yml`.
7. **Federation steward drafts, never decides.** `federation pull` may draft proposals (`status: draft`); only hives ratify (2/3), or founders while fewer than 3 voting hives exist (`status: founding`, `decided_by`). A feed never names a person (`feed.leaks`); regenerate feeds and the index with `make build` (drift-gated).
8. **People relationship >> business; tech magnifies both** (Paul, 2026-11-26). A 1:1 gives first and is scored first on `felt_heard`; tools tally, never replace the meeting. Discovery rules R1–R5 are code (`discovery.RULES`), one per data row.
9. **Never contact anyone, spend money, or register a hive on someone's behalf.** Founders own direction, money and evaluation.
10. **Every icon carries a one-sentence `data-hint`; the main page opens in three levels; `hint-kit.js` is a pinned copy from agentic-portfolio.**
   Hints: 4–30 English words / 8–60 Chinese characters, both languages on bilingual pages (`#hints` island + `data-hint-key`).
   Levels: one `<div data-levels>` in `web/index.html`, tabs 1/2/3, content marked `data-level-min`; starter chips and the
   sign-up stay on level 1. `web/hint-kit.js` is byte-for-byte agentic-portfolio `public/hint-kit.js` v1.3 (a level button outside the switch opens its level in place; `data-level-max` hides a used "Keep going" button) (sha pinned in
   `tests/test_hints.py`); never edit it here, re-copy and re-pin. `gather.html` inlines it via `make build`.

## Gates
`make check` before every PR (drift · example hive · federation · pytest + node golden test · quality floor).
`make deploy` = check → Vercel prod → `live_check.py` on the origin and on the public address https://futuremake.io/honeycomb (fetched with no trailing slash: the proxy 308s `/honeycomb/`)
(agentic-portfolio's `vercel.json` proxies `/honeycomb` here; the first `<script>` in `web/index.html` sets `<base href>`; keep it first). `make mirror` republishes `web/` to GitHub Pages, the URL
mainland China can reach (`*.vercel.app` is DNS-poisoned there); `make china` measures both from mainland probes.
Asset paths in `web/` stay relative (the mirror lives under `/alumni-honeycomb/`). Doc sync: a behavior change ships with `CHANGELOG.md`,
`README.md` and this file in the same PR.

## Where things are
| Topic | Files |
|---|---|
| Charter, North Star, principles | `data/charter.yml` |
| Roles, cell shape, capacity, seasons | `data/honeycomb.yml` |
| Rules engine | `honeycomb/check.py` (+ `tests/test_honeycomb.py`) |
| Vital signs, North Star, 10X verdict | `honeycomb/pulse.py`, `data/strategy.yml` |
| Recruit shortlist | `honeycomb/recruit.py` |
| Federation: hash, registry, 2/3 vote | `honeycomb/federation.py`, `data/federation.yml`, `docs/GOVERNANCE.md` |
| Calling Compass | `data/compass.yml`, `web/compass.js`, `honeycomb/compass.py`, `tests/compass.test.mjs` |
| Meetings + sign-up | `data/events.yml` (ids must match agentic-portfolio `lib/honeycomb-signup.ts`); the form posts to futuremake.io `/api/honeycomb-signup` with `adult`, `consent` and an optional `src` tag from `?src=` (PIPL cross-border yes; both required server-side, `test_signup_form_asks_cross_border_consent_and_no_faith`); the meeting URL never goes in this repo (`test_first_meeting_is_after_thanksgiving_and_link_stays_private`) |
| Federation: clock, feeds, learning cards, index, ripe drafts | `honeycomb/feed.py`, `honeycomb/federation.py`, `honeycomb/learn.py`, `data/federation.yml`, `federation/index.json`, `docs/FEDERATION.md`, `tests/test_federation_sync.py` |
| Website | `web/index.html` (中文 first; three levels via the `data-levels` switch: 1 Glance · 2 Explain · 3 Everything), PWA files in `web/`; hover hints + levels kit `web/hint-kit.js` (pinned copy), gate `tests/test_hints.py` |
| Pre-launch 1:1s (whom to meet, question card, tally, pre-committed rules) | `data/discovery.yml`, `honeycomb/discovery.py`, `docs/DISCOVERY.md`, `docs/DISCOVERY-CARD.md` (generated; `discovery card --check`), `hives/example/discovery/` (simulated); real people and notes only in `hives-private/discovery/` (people, names, briefs, interviews) |
| Member card: proof levels, role minimums, honest hours, personal loop | `data/membership.yml`, `honeycomb/member.py`, `docs/MEMBERSHIP.md`, `hives/example/members/` (simulated); real cards in `hives-private/members/`. School proof is never safety; the word "verified" is never shown; tools are free inside the hive (P7); every card has `invited_by` unless `founder`; `member.duplicates` flags look-alikes. The owner passphrase is never shortened; phone sign-in is a 30-day signed session via `room.html?owner=` (`make signin` signs in this Mac's default browser and shows a phone QR; `honeycomb/owner.py` finds the passphrase without prompts: env → agentic-portfolio `.env.local` → keychain; never printed) |
| Private pre-launch room | `web/room.html` (also records a talk after explicit all-party consent → agentic-portfolio `/api/honeycomb-room/talk`: Whisper transcript, AI drafts, the owner confirms; audio never stored) (no names; owner session `portfolio-owner-token`), data from agentic-portfolio `/api/honeycomb-room` (owner-only, 404 otherwise); `discovery push` / `discovery pull` with `HONEYCOMB_OWNER_TOKEN` |
| Signed feeds, scale design, Web3 adopt/reject | `honeycomb/sign.py`, `feed.json.sig` per hive, `pubkey` in `data/federation.yml`, `federation.signature_status`, `docs/SCALE.md`; real private keys only in `hives-private/keys/`; simulated hives commit `TEST-ONLY-signing.key` |
| Meeting summaries, Release Agreement, digests, CEO toolkit | `data/release.yml`, `honeycomb/summary.py` (`check` blocks names/contacts/sensitive topics/unapproved quotes/missing approvals; `released`; `digest` ≤5), `meetings[]` in hive files, feed `summaries` (federation tier only), `docs/TOOLKIT.md`. Transcripts and audio never leave the meeting |
| Gather: 10ⁿ events from tables of ≤10, one self-contained page | `data/gather.yml`, `honeycomb/gather.py` (`plan`, `extinction`/`odds`/`observed` = compounding by Galton–Watson odds, `check` refuses a target under 99% survival, `payload`, `sync`); the page is plain-language only (`JARGON` list in the e2e, tap targets ≥ 44 px), `web/gather.html` (data inlined between `<script id="D">` markers by `make build`; drift-gated; no external scripts so the downloaded file works offline), `docs/GATHER.md`, `tests/test_gather.py` (incl. Python/Node lint parity), `tests/e2e/gather.e2e.mjs` (`make e2e`, real Chrome; run before any change to the page ships) |
| Launch kit (posts per platform, posters, videos) | `web/launch.html`, `web/launch/*.png` and `*.mp4`, `scripts/launch_poster.mjs` (edit SCHOOLS/TIME, re-run; overflow check). Posting is always Paul's click; never automate a composer |
| Launch readiness ("Mama"): runway, GO/NO-GO, plans A/B/C | `data/launch.yml` (rules, bilingual plans, scenarios, the anonymised Dec 5 record), `honeycomb/launch.py` (`runway`, `check`, `drill`, `rules_check`), `python -m honeycomb launch runway\|check\|drill` (`launch check` in `make check`), `docs/LAUNCH.md`, `tests/test_launch.py`. Real speakers/venues only in `hives-private/launch.yml`; core-team 1:1 records (two seats: lead + one link carried) in `hives-private/team/<id>.yml`. Every scheduled YouTube broadcast gets Auto-start on |
| Clubs: a hive with a public face (YGCA, proposed) | `data/clubs/<id>.yml` (single source of truth; futuremake.io/yale mirrors it via agentic-portfolio `scripts/sync-yale.mjs`), `honeycomb/club.py` rules C1–C13 (failure modes answered by mechanisms with sourced evidence; plain non-religious, non-political public text; "(proposed)" until recognized; founder never president; money never pooled; give-first offers to sister groups; 12-week plan with numeric bars, results only with evidence; form text approved before submit), `docs/clubs/<id>.md` generated (`club render --check`), `tests/test_club.py` |
| Connection menu: chat, video, AI notes, docs, record — tools others run | `data/tools.yml`, `honeycomb/tools.py` (M1 we never host · M2 ≥2 ready options per job in CN and elsewhere · M3 credible open source · M4 a path into `meetings[]` · M5 China reach is a dated probe), `docs/CONNECT.md` (table generated: `tools table --check` in `make check`); a meeting's `via:` must be a menu id and never leaves the hive. Re-probe with `scripts/china_probe.py <url>`; keep probe URLs free of `meet.google.com/` (the meeting-link guard) |
| China access | `docs/CHINA-ACCESS.md`, `scripts/publish_mirror.sh`, `scripts/china_probe.py` |
