# Edge battery + discovery chamber

```bash
# nodes
PORT_BASE=4200 NODE_NAME=alpha DATA_DIR=./data/alpha node stack/smoke-servers.mjs &
PORT_BASE=4300 NODE_NAME=beta  DATA_DIR=./data/beta  node stack/smoke-servers.mjs &
CHAMBER_PORT=4220 node stack/discovery-chamber.mjs &

# agents discover + collude + implement
curl "http://127.0.0.1:4220/api/chamber/run?topic=metering%20brier%20federation"
curl http://127.0.0.1:4220/api/chamber/implement
curl http://127.0.0.1:4220/api/chamber/work

# long edge test
node stack/edge-test.mjs
```

Outcome floor gate (IMPL-5): after 20 ticks, portfolio fails if no program has Brier outcomes.
