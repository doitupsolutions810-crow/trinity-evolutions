# Coherent parallel

1. **Second node** — A (:42xx) and B (:43xx), federation wired
2. **External actuals** — Portfolio requires `source`; **promote blocked until actual exists**
3. **Foreign-key seals** — Ed25519 private in memory only; **offline verify** via `stack/verify-seal-offline.mjs`

```bash
node stack/coherent-parallel.mjs
node stack/test-coherent.mjs          # 23 assertions
node stack/verify-seal-offline.mjs    # no organism process required
```

## Promote gate

```bash
curl -X POST localhost:4311/api/organism/promote -d '{"claim":"x"}'   # 403 no actual
curl -X POST localhost:4203/api/portfolio/actual -H 'content-type: application/json' \
  -d '{"actual":0.8,"predicted":0.7,"source":"human-lab"}'
curl -X POST localhost:4211/api/organism/promote -d '{"claim":"ok"}' # 200
```

## Offline verify

Writes `stack/data-coherent/last-seal-node-A.json` on tick/promote. Verify with public PEM only — organism can be killed.
