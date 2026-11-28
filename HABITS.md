# Operational habits — the evolution that is policy

Implemented in **trinity-tight-binding** (defaults **on**).

| Habit | Effect |
|-------|--------|
| Dry-run before tick | Tick refused without a fresh successful dry-run |
| Spend-check | Tick refused if treasury envelope fails |
| Promote-gate | Promote refused if institution quality gate fails |

```bash
curl -X POST localhost:4211/api/organism/dry-run
curl -X POST localhost:4211/api/organism/tick
curl localhost:4211/api/organism/habits
```

This is the fork made concrete: tight binding is not only five gates — it is a **habit of refusal** under constraint.
