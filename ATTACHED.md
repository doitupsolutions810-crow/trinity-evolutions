# Attached constellation

All five evolutionary layers + tight binding run **in parallel, coherently**, under locked habits and one constitution.

```bash
node stack/attach-all.mjs
```

| Port | Layer |
|------|-------|
| 4201 | Persistent Institution |
| 4202 | Federated Network |
| 4203 | Calibrated Portfolio |
| 4204 | Attested Agent |
| 4205 | Self-Funding |
| 4211 | Tight Binding (organism) |

## Coherent flow

```bash
curl localhost:4211/api/attached          # all layers health + constitution
curl -X POST localhost:4211/api/organism/dry-run   # live gate check
curl -X POST localhost:4211/api/organism/tick      # habits + upstream institution
```

Proven live:
- Tick without dry-run → **403**
- Dry-run probes treasury, portfolio, federation, attest → wouldAllow
- Tick with dry-run → institution chamber + treasury debit
- habitsLocked: true

Full runner: `stack/attach-all.mjs` in the monorepo / local artifacts tree.
