# Coherent parallel

Three open paths, one process tree:

1. **Second node** — Node A (:42xx) and Node B (:43xx), federation wired both ways
2. **External actuals** — Portfolio accepts only actuals with a `source` label (organism cannot invent them)
3. **Foreign-key seals** — Ed25519 keypair; private key in memory only; public key at `stack/data-coherent/seal-public.pem`

```bash
node stack/coherent-parallel.mjs   # boot both nodes
node stack/test-coherent.mjs       # 18 assertions
```

## Ports

| Node | Institution | Federation | Portfolio | Attest | Treasury | Tight |
|------|-------------|------------|-----------|--------|----------|-------|
| A | 4201 | 4202 | 4203 | 4204 | 4205 | 4211 |
| B | 4301 | 4302 | 4303 | 4304 | 4305 | 4311 |

## External actual

```bash
curl -X POST localhost:4203/api/portfolio/actual \
  -H 'content-type: application/json' \
  -d '{"actual":0.8,"predicted":0.7,"source":"human-lab"}'
```

Without `source` → 400.

## Seal

After a successful tick, response includes `seal.signature`. Verify offline with `seal-public.pem` or `POST /api/seal/verify`.

Private key is never written to disk.
