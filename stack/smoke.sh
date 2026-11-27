#!/usr/bin/env bash
# Smoke-test the running Trinity stack.
set -euo pipefail

pass=0
fail=0

check() {
  local name="$1"
  local url="$2"
  if curl -sf --max-time 3 "$url" >/dev/null; then
    echo "  OK  $name"
    pass=$((pass + 1))
  else
    echo "  FAIL $name ($url)"
    fail=$((fail + 1))
  fi
}

echo "Trinity stack smoke"
check institution http://localhost:4201/health
check federation  http://localhost:4202/health
check portfolio   http://localhost:4203/health
check attest      http://localhost:4204/health
check treasury    http://localhost:4205/health
check loose       http://localhost:4210/health
check tight       http://localhost:4211/health

echo ""
echo "Governed tick (tight binding):"
curl -sf -X POST http://localhost:4211/api/organism/tick | head -c 400 || echo "(tick failed — is stack up?)"
echo ""
echo ""
echo "Institution tick:"
curl -sf -X POST http://localhost:4201/api/institution/tick | head -c 400 || echo "(tick failed)"
echo ""
echo ""
echo "Result: $pass passed, $fail failed"
[[ "$fail" -eq 0 ]]
