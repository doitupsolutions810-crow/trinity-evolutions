# Operational habits — locked by default

In **trinity-tight-binding**, core habits cannot be turned off via API unless the process starts with `HABITS_UNLOCK=1`.

| Habit | Effect while locked |
|-------|---------------------|
| Dry-run before tick | Tick refused without fresh wouldAllow dry-run |
| Spend-check | Tick refused if treasury envelope fails |
| Promote-gate | Promote refused if quality gate fails |

**Tick without a fresh dry-run stays impossible** under normal operation.

Unlock is an environment choice, not a request-body toggle — the institutional constraint held when you are tired or sure you are right.

```bash
curl -X POST localhost:4211/api/organism/dry-run
curl -X POST localhost:4211/api/organism/tick
curl localhost:4211/api/organism/habits   # habitsLocked: true
```
