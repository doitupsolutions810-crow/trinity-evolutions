# Trinity Smoke Constellation

## Metered treasury
Each tick records a cost line and burns runway:
- allowed tick: **0.014** token-hours (base 0.008 + promotion 0.004 + seed 0.002)
- blocked tick: **0.009** (base + small penalty path)

```bash
curl http://127.0.0.1:4205/api/treasury/status
# runwayTokenHours, totalSpent, costPerAllowedTick

curl http://127.0.0.1:4205/api/treasury/costs
# recent tick_cost entries
```

Costs append to `data/<node>/costs.jsonl`.

## Outcome / Brier
```bash
curl "http://127.0.0.1:4203/api/portfolio/resolve?predicted=0.8&actual=1&eventId=bench-1"
```

## Persistence
Atomic write (tmp + fsync + rename). Daemon survives long runs.

## Two nodes
```bash
bash stack/run-two-nodes.sh
```

## Gates
1. veto  2. treasury  3. portfolio  4. federation  5. attestation  6. marketplace
