#!/usr/bin/env node
/**
 * Refusal integration tests - prove locked habits with HTTP.
 * Expects attach-all.mjs (or equivalent) on :4211.
 *
 *   node stack/attach-all.mjs &
 *   node stack/test-refusal.mjs
 */
const BASE = process.env.TIGHT_URL || "http://127.0.0.1:4211";

let passed = 0;
let failed = 0;

async function req(method, path, body) {
  const r = await fetch(BASE + path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try { json = await r.json(); } catch { json = null; }
  return { status: r.status, json };
}

function assert(name, cond, detail) {
  if (cond) {
    console.log("  PASS  " + name);
    passed++;
  } else {
    console.log("  FAIL  " + name + (detail ? " - " + detail : ""));
    failed++;
  }
}

async function main() {
  console.log("Trinity refusal tests against " + BASE);
  console.log("");

  const health = await req("GET", "/health");
  assert("health ok", health.status === 200 && health.json?.ok === true, String(health.status));

  const habits = await req("GET", "/api/organism/habits");
  assert(
    "habitsLocked true",
    habits.json?.habitsLocked === true || habits.json?.habits?.requireDryRunBeforeTick === true,
    JSON.stringify(habits.json)
  );

  const tick1 = await req("POST", "/api/organism/tick");
  assert(
    "tick without dry-run -> 403",
    tick1.status === 403 && tick1.json?.allowed === false,
    "status=" + tick1.status + " body=" + JSON.stringify(tick1.json)
  );
  assert(
    "403 reason mentions dry-run",
    /dry-run/i.test(JSON.stringify(tick1.json)),
    JSON.stringify(tick1.json)
  );

  const dry = await req("POST", "/api/organism/dry-run");
  assert(
    "dry-run succeeds",
    dry.status === 200 && (dry.json?.wouldAllow === true || dry.json?.dryRun === true),
    JSON.stringify(dry.json)
  );

  const tick2 = await req("POST", "/api/organism/tick");
  assert(
    "tick with dry-run -> 200",
    tick2.status === 200 && tick2.json?.allowed === true,
    "status=" + tick2.status + " body=" + JSON.stringify(tick2.json)
  );

  const cfg = await req("POST", "/api/organism/configure", { requireDryRunBeforeTick: false });
  const blocked =
    cfg.status === 403 ||
    (cfg.json?.rejected && cfg.json.rejected.includes("requireDryRunBeforeTick")) ||
    cfg.json?.habitsLocked === true;
  assert(
    "configure cannot disable dry-run habit",
    blocked || cfg.json?.config?.requireDryRunBeforeTick !== false,
    "status=" + cfg.status + " body=" + JSON.stringify(cfg.json)
  );

  const cons = await req("GET", "/api/organism/constitution");
  assert(
    "constitution has digest",
    typeof cons.json?.digest === "string" && cons.json.digest.length >= 16,
    JSON.stringify(cons.json)
  );

  console.log("");
  console.log("Result: " + passed + " passed, " + failed + " failed");
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error("test runner error:", e.message);
  process.exit(2);
});
