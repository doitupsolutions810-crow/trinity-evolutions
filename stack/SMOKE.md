# Trinity Smoke Constellation

Persistent multi-node research organism (pure JS).

## Two-node federation

```bash
bash stack/run-two-nodes.sh
# alpha: ports 4201–4211   beta: 4301–4311
```

Cross-node challenge:
```bash
# on alpha
curl -X POST http://127.0.0.1:4202/api/federation/refute
curl "http://127.0.0.1:4202/api/federation/push?target=http://127.0.0.1:4302"

# beta now fails federation gate until resolve
curl http://127.0.0.1:4311/api/organism/gates
curl -X POST http://127.0.0.1:4302/api/federation/resolve
```

Each node has its own `data/<name>/` (state, outcomes, ledger) and ed25519 node id.

## Env
- `PORT_BASE` (default 4200) — service ports are base+1..+11
- `NODE_NAME` (default alpha)
- `DATA_DIR` — override data path

## Gates
1. veto  2. treasury  3. portfolio (Brier)  4. federation (open refs)  5. attestation  6. marketplace

## Outcomes / seals / veto
```bash
curl "http://127.0.0.1:4203/api/portfolio/outcome?predicted=0.8&actual=1"
curl -X POST http://127.0.0.1:4204/api/attest/seal
curl -X POST http://127.0.0.1:4211/api/organism/veto
```
