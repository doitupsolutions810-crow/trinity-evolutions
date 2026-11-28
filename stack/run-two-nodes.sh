#!/usr/bin/env bash
# Boot alpha (4200+) and beta (4300+) with separate data dirs
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$ROOT/data/alpha" "$ROOT/data/beta"

PORT_BASE=4200 NODE_NAME=alpha DATA_DIR="$ROOT/data/alpha" \
  node "$ROOT/stack/smoke-servers.mjs" > "$ROOT/data/alpha/node.log" 2>&1 &
echo "alpha pid $!  ports 4201-4211"

PORT_BASE=4300 NODE_NAME=beta DATA_DIR="$ROOT/data/beta" \
  node "$ROOT/stack/smoke-servers.mjs" > "$ROOT/data/beta/node.log" 2>&1 &
echo "beta  pid $!  ports 4301-4311"

sleep 1
echo "link peers..."
curl -s "http://127.0.0.1:4202/api/federation/peer/add?url=http://127.0.0.1:4302"
echo
curl -s "http://127.0.0.1:4302/api/federation/peer/add?url=http://127.0.0.1:4202"
echo
echo "ready: alpha :4211  beta :4311"
