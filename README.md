# Sangha: Cooperative Gig Services Platform
**SIH26089 · Ministry of Cooperation (NCCT)**

On Sangha, workers own the platform. Each labour cooperative runs its own booking marketplace. Workers keep **100% of the service price**, jobs are rotated fairly instead of going to whoever is nearest, welfare is built into every booking, and members set rates by **one-member-one-vote**.

## Run
```bash
npm install
npm run dev        # http://localhost:3000
npm test           # vitest: pricing, state machine, ledger, audit chain, matcher, governance
npm run sim        # 1,000 requests × 200 workers: fair matcher vs nearest baseline → sim/results.json
```
No keys are needed. The demo runs on a deterministic **in-memory seeded store** (`lib/store.ts`): 3 Bengaluru coops, 200 members and about 2k historical bookings. Payments are **simulated test-mode UPI**. e-Shram/PMSBY/PM-JAY linkage is a **mock** throughout.

## Demo path (5 min)
| Step | URL |
|---|---|
| Landing: ₹ retained counter, payout comparison | `/` |
| Customer books a plumber (stepper → receipt → test pay) | `/app/book` |
| Worker phone in Kannada: accept → OTP → complete | `/w?lang=kn` |
| "Why did I get this job?" score breakdown | `/w/why/<bookingId>` |
| Admin dispatch board, fairness monitor | `/coop/blr-south/dispatch`, `/fairness` |
| Admin tries direct price edit → **blocked** → proposal | `/coop/blr-south/rate-card` |
| Members vote → quorum → auto-executes → rate card updates | `/coop/blr-south/proposals` |
| Hash-chained audit log (verified) | `/coop/blr-south/audit` |
| Federation: cross-coop KPIs + 7-day forecast | `/fed/overview` |
| Fairness proof (Gini, Lorenz, zero-job workers) | `/sim` |

## Simulation result (seed 2026)
| Metric | Nearest baseline | Sangha matcher |
|---|---|---|
| Gini of jobs per worker | 0.502 | **0.275** |
| % workers with zero jobs | 12.5% | **0.0%** |
| Mean travel distance | 1.36 km | 2.04 km |
| Acceptance rate | 78.8% | 77.9% |

## Layout
```
lib/booking/{pricing,state}.ts   price breakdown (worker = 100%) · booking state machine
lib/matching.ts                  eligibility, weighted fair scorer, floor boost, Gini/Lorenz, nearest baseline
lib/ledger.ts                    double-entry settlement, derived balances
lib/governance.ts, execute.ts    votes, quorum/threshold tally, auto-execution of passed proposals
lib/audit.ts                     sha256(prevHash + payload) chain + verifier
lib/forecast.ts                  TS seasonal-baseline forecast (scheduling only, never pricing)
lib/sim.ts, sim/run.ts           simulation harness
lib/actions.ts                   server actions (booking flow, offers, votes, admin)
app/(marketing|customer|worker|coop|federation)
```

## Next (P1)
MongoDB/Mongoose models behind `lib/store.ts`, Clerk Organizations for cooperatives, Razorpay test keys, welfare claims + disputes with Claude summaries, SSE tracking, Python `/ml` forecast service, PWA offline shell, Playwright smoke test.
