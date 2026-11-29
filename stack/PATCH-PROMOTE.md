Local monorepo `stack/coherent-parallel.mjs` includes:

- `POST /api/organism/promote` — 403 until Portfolio has external actual
- Writes `data-coherent/last-seal-{nodeId}.json` on tick/promote for offline verify
- Seal body returned in tick response for offline tooling

CI uses `test-coherent.mjs` (23 tests) + `verify-seal-offline.mjs`.

If GH `coherent-parallel.mjs` lacks promote, copy from local artifacts or re-push full file.
