# Trinity Smoke Constellation

Persistent multi-node research organism with **stable node identity** and **signed challenges**.

## Node identity

Each data dir holds `node-key.json` (ed25519 PEM keypair + nodeId).
Restart keeps the same nodeId. Claims and refutations are signed with that key.

```bash
curl http://127.0.0.1:4204/api/attest/node
# { nodeId, algorithm, publicKey, persistentKey: true }
```

## Signed refutations

```bash
curl -X POST http://127.0.0.1:4202/api/federation/refute
# returns payload + signature + publicKey + verified: true

curl "http://127.0.0.1:4202/api/federation/push?target=http://127.0.0.1:4302"
# peer stores refutation and verifies signature
```

Receiving node checks `verify(payload, signature, publicKey)`. Challenges travel with the challenger's key.

## Two nodes

```bash
bash stack/run-two-nodes.sh
# alpha 4201-4211  beta 4301-4311
```

## Gates
1. veto  2. treasury  3. portfolio (Brier)  4. federation (open refs)  5. attestation  6. marketplace

## Data per node
`data/<name>/state.json`, `outcomes.jsonl`, `ledger.jsonl`, `node-key.json`
