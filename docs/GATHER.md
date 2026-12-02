# Gather: the smallest page that starts a gathering of any size and makes it grow · 聚在一起

**One question:** what is the least a 10-year-old or an 85-year-old needs on one screen to start a gathering of 10,
100, 1,000 … people, anywhere (mainland China included), and how do we make each gathering *likely by the odds* to
seed a bigger one?
**This page does NOT answer** which video apps China can reach ([CONNECT.md](CONNECT.md)), what may leave a meeting
([TOOLKIT.md](TOOLKIT.md)), or how notes travel between schools ([SCALE.md](SCALE.md)).

**Live:** https://futuremake.io/honeycomb/gather.html (linked from https://futuremake.io/honeycomb). One file: **存到手机 /
Save to phone** saves it, and the saved file works offline.
**Honest status:** built, tested in a real browser; 0 real gatherings have used it yet.

## The picture: a dumpling night that becomes a national dinner

One family makes dumplings at one table: ten people, one pot, one conversation. A hundred people do not crowd one pot;
they set ten tables and start when the same bell rings. A hundred thousand people are ten thousand tables on one clock.
At the end each table writes what it learned, with no cook's name on it, and asks: *who will host a table next time?*

| Dumpling night | On the page (what the person sees) | Under it (never shown) |
|---|---|---|
| "Come over, it's easy" | Home: 把人聚在一起, ✓免费 ✓不用注册 ✓不留你的名字、邮箱或 cookie，只匿名计数, three doors | `#home`, 3 `.door` buttons |
| How many tables | 一桌朋友 · 一个大厅 · 一所学校 · 一座城市 · 一个国家 · 全世界 | `gather.plan(n)`: 10ⁿ people, 10ⁿ⁻¹ tables |
| Everyone's own kitchen | "有人在中国大陆吗？" then only apps that open for all | `D.video[cn|world]` from `data/tools.yml` probes |
| The same bell | Beijing · California · New York times, worked out for you | `Intl` time zones in the invite |
| How the evening runs | A ring timer with one plain sentence per step | `agenda` (1-2-4-All), 40 min |
| The recipe card, no names | 今天的收获: three questions, two counters, "everyone agrees" | a `meetings[]` note; blocked by phone/email/sensitive words (`summary.py` patterns) |
| "Who hosts next?" | "下次可能有 30 人！" and **我也来办一桌 →** | `hosts_next`; the compounding odds below |

## What people worry about, and how the page answers each one

Assumed context: someone gets the link in a WeChat or group chat, opens it on a phone, has never seen it, and will
leave within about 10 seconds if it looks like work. Many are not comfortable with technology; some read small text
with difficulty; mainland members cannot open Google services.

| # | The worry, in their words | What the page does | Principle or best practice | Assumption it rests on |
|---|---|---|---|---|
| 1 | "Is this for me? Can I do this?" | One promise in 7 characters, one line of benefit, three big doors that say what you get | Recognition over recall (Nielsen #6); Hick's law: 3 choices, not 12; benefit before mechanism | People decide in seconds and won't read instructions |
| 2 | "Will it cost money or ask me to sign up?" | ✓免费 ✓不用注册 ✓不留你的名字、邮箱或 cookie，只匿名计数, above the doors | Remove perceived risk before asking for effort | True by design: no server, no account (P7); the only thing sent is the anonymous visit count of futuremake.io's sister.js (no name, email or cookie) |
| 3 | "Will they record me? Is my privacy safe?" | Notes ask about ideas, not people; phone numbers and emails block saving; nothing is saved until everyone agrees; nothing is uploaded | Privacy by default and data minimisation (PIPL Art. 6); Chatham House Rule; error *prevention* over error messages (Nielsen #5) | The note leaves only as a file the host chooses to send |
| 4 | "Can my friends in China join?" | Asks one yes/no question, then shows only apps that open there (Google Meet is never offered) | Design for the weakest link; measure, don't assume (8 mainland probes per app) | The 2026-11-30 probes still hold; re-probed before big events |
| 5 | "What time is that for them?" | Converts to Beijing, California and New York automatically | Do the arithmetic for the user | Most members are in those three zones |
| 6 | "What do we even talk about? Awkward silence." | Three one-tap starter questions; the timer makes everyone think alone, then talk in pairs, then fours | Structure lowers social risk; think-alone-first gives quiet people a voice (1-2-4-All) | A good first question matters more than the tool |
| 7 | "Will it drag on?" | A 40-minute ring with one sentence per step; it moves on by itself | Visible progress and a fixed end; fits Tencent Meeting's free 40 minutes | Hosts will start the timer when the call starts |
| 8 | "A thousand people? I can't organise that." | "That's 100 tables of up to 10. You only host your own." | Chunking; Dunbar's small-group layer; any size is the same small job repeated | Each table finds its own host |
| 9 | "Was it worth it? What now?" | Save → 🌱 "下次可能有 30 人！" → **我也来办一桌 →** | Peak-end rule: end on a high; turn a feeling into one next action immediately | Most decisions to return are made in the last minutes |
| 10 | "Will I break something or lose my writing?" | A Back button on every screen; drafts kept on the phone; Save stays grey until it's safe, with a kind reason | Forgiveness and undo (Apple HIG); constraints instead of warnings | The phone allows local storage (the page still works if it doesn't) |
| 11 | "I can't read this" / "My fingers are big" | 19 px text, 21 px questions, buttons 58–64 px high, high contrast, dark mode | Apple HIG: tap targets ≥ 44 pt; WCAG contrast | Older users and children use phones, not laptops |
| 12 | "It's in the wrong language" | 中文 first, EN one tap away; the choice is kept | Speak the reader's language at the door | Chinese-first audience, English second |

## Compounding by the odds, not by luck

**The model.** Treat each table as a parent. Each of its m people (up to 10) says "I'll host a table next time" with
probability p, and each yes becomes a child table. The number of children per table is Binomial(m, p), so the growth
factor is **R = m·p**. In this kind of process (a Galton–Watson branching process) one chain dies out with probability
q, the smallest solution of **q = (1 − p + p·q)^m**. With k independent seed tables, *all* chains die only with
probability **q^k**. `python -m honeycomb gather odds --p 0.15 --seeds 5`

| p (share who say yes) | R | One table's chain survives | 3 seeds | 5 seeds | 10 seeds |
|---|---|---|---|---|---|
| 0.05 | 0.5 | 0% | 0% | 0% | 0% |
| 0.10 | 1.0 | ≈0% | ≈0% | ≈0% | ≈0% |
| 0.12 | 1.2 | 34% | 72% | 88% | 98.5% |
| **0.15** | **1.5** | **63%** | **95%** | **99.3%** | **≈100%** |
| 0.20 | 2.0 | 84% | 99.6% | ≈100% | ≈100% |

Two facts fall out. **Below p = 0.10 nothing survives at any launch size**, so a big launch event does not save a weak
loop. **Above p = 0.15, five independent seed tables make survival ≈ 99%**, so many small starts beat one big one.
The design is the two levers, wired in:

| Lever | Raises | How it is built in | Principle |
|---|---|---|---|
| The ask is inside the 40 minutes (last step, 5 min) | p | `agenda` step `next`; the timer reaches it for every table | Peak-end rule; asking at the warmest moment |
| Saying yes costs one minute | p | **我也来办一桌 →** opens planning; the question and invite are pre-written | Lower the activation cost and more people act |
| The payoff is visible | p | "下次可能有 30 人" on the counter and the celebration | Goal-gradient effect: visible progress motivates |
| The yes is counted in front of the table | p (and follow-through) | the "host next time" counter, filled together | Commitment and consistency |
| Five or more independent starts | survival | `compounding.seeds: 5`; different hosts, schools and questions | Diversification: q^k |
| A sensor and a tripwire | honesty | `gather pulse <notes.yml…>` → p, R, growing / at risk / dying; `gather.check` refuses a target that misses 99% | Pre-committed feedback rule |
| What is learned becomes the next question | quality | notes → digest → the next gathering's starter question | Knowledge compounds as well as headcount |

**The assumptions that could break it, and what we watch:**
- **Saying yes isn't doing it.** People who say "I'll host" do not all host. So stated p is an early reading; the real one
  is *tables actually held next round ÷ people this round*. Until we have that number, aim for stated p ≥ 0.30 so the
  real one clears 0.15.
- **The seeds may not be independent.** A bad question or a holiday weekend sinks every seed at once. So the seeds use
  different hosts, schools and starter questions, and they run on different weekends.
- **R is capped by table size.** With m = 10, R ≤ 10. Smaller tables need a larger p.

**Tripwire:** if `gather pulse` reads *dying* (p ≤ 0.10) after two rounds, stop inviting more people and ask the hosts
what stopped them.

## Tested before release

- `make check`: the size arithmetic for n = 1…5; the odds (below R = 1 nothing survives; p = 0.15 with 5 seeds survives
  99.3%); a weak target is refused; pulse verdicts; the page holds only inline code and current data; the China list;
  the link from the public page; and the privacy patterns in Python and Node against the same examples.
- `make e2e` (real Chrome; desktop and phones at 390 and 360 px; 中文 and English; a fake clock): no jargon on the page;
  every home tap target ≥ 44 px; no sideways scroll; Back works; 10,000 people is said as 1,000 tables; Beijing 9:00 for Sat
  5 PM California; starter questions fill with one tap; Google Meet is never offered to a China table; the invite carries
  the app, link and time; the timer moves on by itself and ends at 40 minutes; a phone number blocks saving; no agreement
  blocks saving; **the saved note passes the Python release check**; saving celebrates and offers *host a table too*; the
  language switch keeps the chosen app; a #run link opens the timer; the saved page works offline; zero console errors.

## Research (read 2026-11-30)

| Fact | Source |
|---|---|
| 1-2-4-All: alone, pairs, fours, all; works for a group of any size | liberatingstructures.com/1-2-4-all |
| World Café: small tables, timed rounds; used for dozens to hundreds | your.wa.gov World Café guide |
| Tencent Meeting free tier: up to 100 people (since April 2023); 40-minute meetings announced Oct 2024 | donews.com; a V2EX thread (Nov 2025, user report) |
| Galton–Watson extinction probability is the smallest fixed point of the offspring generating function | standard branching-process result (e.g. Athreya & Ney, *Branching Processes*, 1972) |
| Tap targets at least 44 × 44 pt | Apple Human Interface Guidelines, Accessibility |
| Recognition over recall; error prevention | Nielsen, *10 Usability Heuristics* (1994) |
| Peak-end rule | Kahneman, Fredrickson, Schreiber & Redelmeier, *Psychological Science* (1993) |
| Goal-gradient effect | Kivetz, Urminsky & Zheng, *Journal of Marketing Research* (2006) |
| Dunbar's layers ≈ 5 / 15 / 50 / 150 | Zhou, Sornette, Hill & Dunbar, Proc R Soc B (2005) |

**What this cannot see:** whether a conversation was good (only that it produced a note), and whether a "yes, I'll host"
becomes a hosted table (only the next round shows it).
