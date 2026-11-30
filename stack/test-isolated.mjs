#!/usr/bin/env node
/** Regression for dual isolated hosts. Host C proves unbounded-only promote 403. */
const A = process.env.NODE_A || "http://127.0.0.1:4211";
const B = process.env.NODE_B || "http://127.0.0.1:4311";
const PF = process.env.PORTFOLIO_A || "http://127.0.0.1:4203";
const PFB = process.env.PORTFOLIO_B || "http://127.0.0.1:4303";
const FEDA = process.env.FED_A || "http://127.0.0.1:4202";
const FEDB = process.env.FED_B || "http://127.0.0.1:4302";
const PC = process.env.PORTFOLIO_C || "http://127.0.0.1:4403";
const C = process.env.NODE_C || "http://127.0.0.1:4411";
const root = new URL(".", import.meta.url).pathname;
let p = 0, f = 0;
async function req(base, m, path, body) {
  const r = await fetch(base + path, { method: m, headers: body !== undefined ? { "Content-Type": "application/json" } : undefined, body: body !== undefined ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch {}
  return { status: r.status, j };
}
function assert(n, c, d) { if (c) { console.log("  PASS  " + n); p++; } else { console.log("  FAIL  " + n + (d ? " - " + d : "")); f++; } }
const { spawnSync } = await import("child_process");
const fs = await import("fs");
const path = await import("path");
console.log("Isolated dual-host regression\n");
assert("A host-A", (await req(A, "GET", "/health")).j?.nodeId === "host-A");
assert("B host-B", (await req(B, "GET", "/health")).j?.nodeId === "host-B");
assert("A cold 403", (await req(A, "POST", "/api/organism/tick")).status === 403);
assert("B cold 403", (await req(B, "POST", "/api/organism/tick")).status === 403);
await req(A, "POST", "/api/organism/dry-run");
await req(B, "POST", "/api/organism/dry-run");
assert("A tick", (await req(A, "POST", "/api/organism/tick")).status === 200);
assert("B tick", (await req(B, "POST", "/api/organism/tick")).status === 200);
assert("self ban A", (await req(PF, "POST", "/api/portfolio/actual", { actual: 0.1, source: "self" })).status === 400);
const cHealth = await req(C, "GET", "/health");
if (cHealth.status === 200 && cHealth.j?.nodeId === "host-C") {
  const onlyU = await req(PC, "POST", "/api/portfolio/actual", { actual: 4, source: "only+unbounded" });
  assert("C unbounded actual accepted", onlyU.status === 200 && onlyU.j?.entry?.unbounded === true);
  const prU = await req(C, "POST", "/api/organism/promote", { claim: "unbounded-only" });
  assert("C promote unbounded-only -> 403", prU.status === 403, JSON.stringify(prU.j));
} else { console.log("  SKIP host-C unbounded-only (not booted)"); }
await req(PF, "POST", "/api/portfolio/actual", { actual: 0.5, predicted: 0.4, source: "iso-reg-A" });
await req(PFB, "POST", "/api/portfolio/actual", { actual: 0.5, predicted: 0.4, source: "iso-reg-B" });
assert("promote A", (await req(A, "POST", "/api/organism/promote", { claim: "iso-reg" })).j?.sealed === true);
assert("promote B", (await req(B, "POST", "/api/organism/promote", { claim: "iso-reg" })).j?.sealed === true);
assert("fed A<-B", (await req(FEDA, "POST", "/api/federation/pull", { peerUrl: FEDB })).status === 200);
assert("lock", (await req(A, "POST", "/api/organism/configure", { requireDryRunBeforeTick: false })).status === 403);
const dataA = path.join(root, "data-host-A");
const dataB = path.join(root, "data-host-B");
const modeA = (await req(A, "GET", "/health")).j?.keyMode || "";
const durable = String(modeA).startsWith("durable");
assert("keyMode reported", modeA === "ephemeral" || durable, modeA);
if (fs.existsSync(path.join(dataA, "last-seal-host-A.json"))) {
  assert("offline A", spawnSync(process.execPath, [path.join(root, "verify-seal-offline.mjs"), path.join(dataA, "last-seal-host-A.json"), path.join(dataA, "seal-public-host-A.pem")], { encoding: "utf8" }).status === 0);
  assert("offline B", spawnSync(process.execPath, [path.join(root, "verify-seal-offline.mjs"), path.join(dataB, "last-seal-host-B.json"), path.join(dataB, "seal-public-host-B.pem")], { encoding: "utf8" }).status === 0);
  const cross = spawnSync(process.execPath, [path.join(root, "verify-seal-offline.mjs"), path.join(dataA, "last-seal-host-A.json"), path.join(dataB, "seal-public-host-B.pem")], { encoding: "utf8" });
  if (durable) assert("shared durable key cross-verifies", cross.status === 0, cross.stdout || cross.stderr);
  else assert("ephemeral cross-key fails", cross.status !== 0, "status=" + cross.status);
  assert("iso no cross files", !fs.existsSync(path.join(dataA, "last-seal-host-B.json")));
}
console.log("\nResult: " + p + " passed, " + f + " failed");
process.exit(f === 0 ? 0 : 1);
