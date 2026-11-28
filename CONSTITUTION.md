# Constitutional policy

Tight binding exposes an exportable **constitution** (`trinity-tight-habits-v1`):

- Locked habits (dry-run, spend-check, promote-gate)
- Gate floors
- SHA-256 digest for peer comparison
- Unlock audit when `HABITS_UNLOCK=1`

```bash
curl localhost:4211/api/organism/constitution
curl -X POST localhost:4211/api/organism/constitution/compare -d @peer.json
curl localhost:4211/api/organism/unlock-audit
```

Nodes that share a digest share a refusal policy. Nodes that do not should not be treated as equivalent under audit.

Full implementation: local `7-tight-binding/backend/src/index.ts` and [trinity-tight-binding](https://github.com/doitupsolutions810-crow/trinity-tight-binding).
