#!/usr/bin/env bash
# Boot all seven Trinity evolution services locally (MOCK=1).
# From trinity-evolutions root:  ./stack/run-all.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOGDIR="${ROOT}/stack/logs"
mkdir -p "$LOGDIR"
PIDS=()

cleanup() {
  echo ""
  echo "Stopping Trinity stack..."
  for pid in "${PIDS[@]:-}"; do
    kill "$pid" 2>/dev/null || true
  done
  wait 2>/dev/null || true
  echo "Stopped."
}
trap cleanup EXIT INT TERM

start_one() {
  local name="$1"
  local dir="$2"
  local port="$3"
  local extra_env="${4:-}"

  echo "→ starting $name on :$port"
  (
    cd "$ROOT/$dir/backend"
    if [[ ! -d node_modules ]]; then
      npm install --silent
    fi
    export PORT="$port"
    export MOCK=1
    eval $extra_env
    npx tsx src/index.ts
  ) >"$LOGDIR/$name.log" 2>&1 &
  PIDS+=($!)
}

start_one institution 1-persistent-institution 4201
start_one federation  2-federated-network      4202 "export NODE_ID=node-local-alpha"
start_one portfolio   3-calibrated-portfolio   4203
start_one attest      4-attested-agent          4204
start_one treasury    5-self-funding            4205

sleep 2

start_one loose 6-loose-binding 4210 \
  "export INSTITUTION_URL=http://localhost:4201 FEDERATION_URL=http://localhost:4202 PORTFOLIO_URL=http://localhost:4203 ATTEST_URL=http://localhost:4204 TREASURY_URL=http://localhost:4205"

start_one tight 7-tight-binding 4211 \
  "export INSTITUTION_URL=http://localhost:4201 FEDERATION_URL=http://localhost:4202 PORTFOLIO_URL=http://localhost:4203 ATTEST_URL=http://localhost:4204 TREASURY_URL=http://localhost:4205"

echo ""
echo "Trinity stack is up (MOCK=1)"
echo "  Institution  http://localhost:4201/health"
echo "  Federation   http://localhost:4202/health"
echo "  Portfolio    http://localhost:4203/health"
echo "  Attest       http://localhost:4204/health"
echo "  Treasury     http://localhost:4205/health"
echo "  Loose        http://localhost:4210/api/tools"
echo "  Tight        http://localhost:4211/api/organism/gates"
echo ""
echo "Logs: $LOGDIR/"
echo "Smoke:  curl -X POST http://localhost:4211/api/organism/tick"
echo "Ctrl+C to stop all."

while true; do sleep 3600; done
