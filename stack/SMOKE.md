# Trinity Smoke Constellation

Persistent, Brier-driven, vetoable, auditable research organism (pure JS).

## Data (survives restart)
- `data/state.json` — programs, multipliers, queue, veto, claims, refutations
- `data/outcomes.jsonl` — predicted vs actual (Brier)
- `data/ledger.jsonl` — event log

## Brier → funding multiplier
| mean Brier | multiplier | stance |
|------------|------------|--------|
| ≤ 0.10 | 1.25 | pursue |
| ≤ 0.20 | 1.10 | pursue |
| ≤ 0.30 | 0.95 | pursue |
| > 0.30 | 0.60 | park |

Portfolio gate requires all multipliers ≥ 0.85. **Recovery works**: enough accurate outcomes raise the mean and reopen promotions.

## Attestation (ed25519)
```bash
curl http://127.0.0.1:4204/api/attest/node
curl -X POST http://127.0.0.1:4204/api/attest/seal
curl http://127.0.0.1:4204/api/attest/claims
```
Each seal is a real ed25519 signature over the claim payload.

## Federation refutations
```bash
curl -X POST http://127.0.0.1:4202/api/federation/refute   # opens challenge — federation gate fails
curl -X POST http://127.0.0.1:4202/api/federation/resolve  # clears oldest open refutation
```

## Gates (fail closed)
1. veto (human)
2. treasury (runway)
3. portfolio (Brier / audit multipliers)
4. federation (open refutations)
5. attestation (seal inventory)
6. marketplace

## Outcomes
```bash
curl "http://127.0.0.1:4203/api/portfolio/outcome?predicted=0.8&actual=1"
curl "http://127.0.0.1:4203/api/portfolio/outcome?predicted=0.9&actual=0"
```

## Boot
```bash
node stack/smoke-servers.mjs
```
