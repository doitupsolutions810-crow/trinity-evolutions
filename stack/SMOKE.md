# Trinity Smoke — coherent stack

## Parallel capabilities

### 1. Metered cost (tokens + wall time)
Each tick estimates tokens from topic length, adds orchestration overhead and measured `ms`, burns runway, appends `data/<node>/costs.jsonl`.

```bash
curl http://127.0.0.1:4205/api/treasury/status
curl http://127.0.0.1:4205/api/treasury/costs
```

### 2. Benchmark outcome source → Brier
Built-in items (coin, dice, card, …). Predictions scored and written through the same portfolio multiplier path.

```bash
curl "http://127.0.0.1:4203/api/portfolio/benchmark/run?predicted=0.5&item=bench-coin-fair"
curl "http://127.0.0.1:4203/api/portfolio/benchmark/run?predicted=0.2&item=bench-dice-six"
curl http://127.0.0.1:4203/api/portfolio/scores
```

Also: `/api/portfolio/resolve?predicted=&actual=&eventId=` for external events.

### 3. Topic compression
Nested seed frames are peeled to a single frame + short core so the queue stays legible across long daemon runs.

### 4. Durable multi-node
Atomic saves, persistent ed25519 keys, signed refutations, veto, audit.

```bash
bash stack/run-two-nodes.sh
```

## Gates
1. veto  2. treasury  3. portfolio (Brier)  4. federation  5. attestation  6. marketplace
