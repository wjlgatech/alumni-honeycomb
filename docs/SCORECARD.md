# Scorecard — generated, do not edit

`make score` writes this file. The numbers come from `scripts/score.py` walking the AST of
`honeycomb`, `scripts` (tests are counted, not graded), so they cannot drift from the code the way a hand-written claim does.

## Today: **99/100**

23 files · 145 functions · 2 classes · 109 tests.
_Second opinion not run — it is opt-in because it is slow: `make score ARGS=--second-opinion`._

| Metric | Now | Weight | Floor | What it means |
|---|---:|---:|---:|---|
| `documented` | 97.6% | 30 | 97 | modules, classes and functions with a docstring — the two-reader rule, machine-checked |
| `sized` | 100.0% | 20 | 100 | functions ≤ 50 lines (one function, one job) |
| `shallow` | 100.0% | 15 | 100 | functions nested ≤ 3 deep (readable branching) |
| `typed` | 99.3% | 15 | 99 | functions annotating every argument and their return |
| `tested` | 100.0% | 20 | 100 | test functions vs production functions (~1 per 2 = 100%) |

## The ratchet

`data/quality-floor.json` is the bar already cleared. `make check` fails if any metric drops below
it, so quality cannot quietly regress. After a real improvement, `make score-bump` raises the floor
to the new number — the loop only tightens.

Floor today: `documented` ≥ 97, `score` ≥ 99, `shallow` ≥ 100, `sized` ≥ 100, `tested` ≥ 100, `tests` ≥ 109, `typed` ≥ 99.

## Trend

| Date | Score | Tests | anyagent OOP |
|---|---:|---:|---:|
| 2026-11-19 | 96 | 24 | — |
| 2026-11-19 | 97 | 27 | — |
| 2026-11-19 | 98 | 30 | — |
| 2026-11-23 | 99 | 47 | — |
| 2026-11-30 | 99 | 105 | — |
| 2026-11-30 | 99 | 109 | — |

No function is over 50 lines or nested deeper than 3.
