# Coherent parallel

| Path | Rule |
|------|------|
| Dual node | A :42xx + B :43xx, federation wired |
| External actuals | `source` required; **self/organism/mock/test/auto banned** |
| Promote | **403 until** Portfolio has a non-banned sourced actual |
| Seals | Ed25519; private never on disk; optional `SEAL_PRIVATE_PEM` + `SEAL_PUBLIC_PEM` for durable keys |
| Offline verify | `verify-seal-offline.mjs` — CI **kills process first** |

```bash
node stack/coherent-parallel.mjs
node stack/test-coherent.mjs           # 24 assertions
# kill process, then:
node stack/verify-seal-offline.mjs
```

## Durable keys

```bash
export SEAL_PUBLIC_PEM="$(cat seal-public.pem)"
export SEAL_PRIVATE_PEM="$(cat seal-private.pem)"  # never commit private
node stack/coherent-parallel.mjs   # keyMode=durable-env
```

## Second host

Run B on another machine with `basePort` env pattern or reverse-proxy federation URLs; digests still compare via `/api/organism/constitution/compare`.
