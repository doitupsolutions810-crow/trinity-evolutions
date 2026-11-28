# Trinity Smoke Constellation

Persistent multi-node research organism with durable saves and Brier outcome pipeline.

## Hardened persistence
- Atomic writes: temp file + fsync + rename
- Tick errors caught — daemon does not die on I/O faults
- Per-node: `state.json`, `outcomes.jsonl`, `ledger.jsonl`, `node-key.json`

## Outcome pipeline (Brier)
```bash
# event-style resolve
curl "http://127.0.0.1:4203/api/portfolio/resolve?predicted=0.8&actual=1&eventId=bench-1"

# equivalent
curl "http://127.0.0.1:4203/api/portfolio/outcome?predicted=0.8&actual=1"

curl http://127.0.0.1:4203/api/portfolio/scores
```
Multipliers update from mean Brier; poor calibration parks programs and fails the portfolio gate.

## Two nodes
```bash
bash stack/run-two-nodes.sh
```

## Gates
1. veto  2. treasury  3. portfolio  4. federation  5. attestation  6. marketplace

## Identity
Persistent ed25519 keys; signed refutations verified on receive.
