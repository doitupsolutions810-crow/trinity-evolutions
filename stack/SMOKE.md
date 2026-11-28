# Trinity Smoke Constellation

Pure-JS seven-service stack with **persistent state** and **Brier-driven funding**.

## Persistence

On every mutation writes:
- `data/state.json` — runway, programs, queue, veto, multipliers
- `data/outcomes.jsonl` — predicted vs actual outcomes
- `data/ledger.jsonl` — append-only event log

Restart reloads scores. A defunded program stays defunded.

## Brier → multiplier

```
mean Brier ≤ 0.10  → 1.25 (well calibrated)
mean Brier ≤ 0.20  → 1.10
mean Brier ≤ 0.30  → 0.95
mean Brier > 0.30   → 0.60 + stance=park
```

Portfolio gate requires all multipliers ≥ 0.85.

## Record an outcome

```bash
curl "http://127.0.0.1:4203/api/portfolio/outcome?predicted=0.8&actual=1"
curl "http://127.0.0.1:4203/api/portfolio/outcome?predicted=0.9&actual=0&programId=prog-demo"
```

## Gates
1. veto (human)
2. treasury (runway)
3. portfolio (Brier/audit multipliers)
4. federation
5. attestation
6. marketplace

## Other controls
```bash
node stack/smoke-servers.mjs
curl -X POST http://127.0.0.1:4211/api/organism/daemon/start
curl -X POST http://127.0.0.1:4211/api/organism/veto
curl -X POST http://127.0.0.1:4211/api/organism/audit
curl -X POST http://127.0.0.1:4205/api/treasury/credit
```
