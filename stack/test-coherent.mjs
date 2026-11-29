#!/usr/bin/env node
/** Coherent parallel tests: dual node, external actual, promote gate, offline seal. */
const A = process.env.NODE_A || "http://127.0.0.1:4211";
const B = process.env.NODE_B || "http://127.0.0.1:4311";
const PORT_A_PF = process.env.PORTFOLIO_A || "http://127.0.0.1:4203";
const FED_A = process.env.FED_A || "http://127.0.0.1:4202";
const FED_B = process.env.FED_B || "http://127.0.0.1:4302";

let passed = 0, failed = 0;

async function req(base, method, path, body) {
  const r = await fetch(base + path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try { json = await r.json(); } catch {}
  return { status: r.status, json };
}

function assert(name, cond, detail) {
  if (cond) { console.log("  PASS  " + name); passed++; }
  else { console.log("  FAIL  " + name + (detail ? " - " + detail : "")); failed++; }
}

async function main() {
  console.log("Coherent parallel tests\n");
  const hA = await req(A, "GET", "/health");
  const hB = await req(B, "GET", "/health");
  assert("node A up", hA.status === 200 && hA.json?.ok, JSON.stringify(hA.json));
  assert("node B up", hB.status === 200 && hB.json?.ok, JSON.stringify(hB.json));
  assert("distinct node ids", hA.json?.nodeId !== hB.json?.nodeId, hA.json?.nodeId + " vs " + hB.json?.nodeId);

  const cA = await req(A, "GET", "/api/organism/constitution");
  const cB = await req(B, "GET", "/api/organism/constitution");
  assert("A has digest", !!cA.json?.digest);
  assert("B has digest", !!cB.json?.digest);
  const cmp = await req(A, "POST", "/api/organism/constitution/compare", { digest: cB.json?.digest });
  assert("constitution compare runs", cmp.status === 200 && typeof cmp.json?.match === "boolean");

  const t0 = await req(A, "POST", "/api/organism/tick");
  assert("A tick without dry-run -> 403", t0.status === 403);
  await req(A, "POST", "/api/organism/dry-run");
  const t1 = await req(A, "POST", "/api/organism/tick");
  assert("A tick with dry-run -> 200", t1.status === 200 && t1.json?.allowed === true);
  assert("A emits seal signature", !!t1.json?.seal?.signature);

  const tb0 = await req(B, "POST", "/api/organism/tick");
  assert("B tick without dry-run -> 403", tb0.status === 403);
  await req(B, "POST", "/api/organism/dry-run");
  const tb1 = await req(B, "POST", "/api/organism/tick");
  assert("B tick with dry-run -> 200", tb1.status === 200 && tb1.json?.allowed);

  const bad = await req(PORT_A_PF, "POST", "/api/portfolio/actual", { actual: 0.5 });
  assert("actual without source rejected", bad.status === 400);
  const good = await req(PORT_A_PF, "POST", "/api/portfolio/actual", {
    actual: 0.8, predicted: 0.7, source: "human-lab-external", note: "test",
  });
  assert("external actual accepted", good.status === 200 && good.json?.entry?.external === true);
  assert("brier computed", typeof good.json?.brier === "number");

  const pull = await req(FED_A, "POST", "/api/federation/pull", { peerUrl: FED_B });
  assert("federation pull A<-B", pull.status === 200);

  const pub = await req(A, "GET", "/api/seal/public");
  assert("public key exported", !!pub.json?.publicKeyPem && pub.json.publicKeyPem.includes("PUBLIC KEY"));

  if (t1.json?.seal?.signature) {
    const v = await req(A, "POST", "/api/seal/verify", { body: JSON.stringify({ probe: true }), signature: t1.json.seal.signature });
    assert("seal verify endpoint responds", v.status === 200 && typeof v.json?.valid === "boolean");
  }

  const cfg = await req(A, "POST", "/api/organism/configure", { requireDryRunBeforeTick: false });
  assert("cannot unlock habits via API", cfg.status === 403);

  const promB = await req(B, "POST", "/api/organism/promote", { claim: "should fail without actual" });
  assert("B promote without actual -> 403", promB.status === 403);
  const promA = await req(A, "POST", "/api/organism/promote", { claim: "promotion after external actual" });
  assert("A promote with actual -> 200", promA.status === 200 && promA.json?.allowed === true);

  const { spawnSync } = await import("child_process");
  const pathMod = await import("path");
  const { fileURLToPath } = await import("url");
  const root = pathMod.dirname(fileURLToPath(import.meta.url));
  const offline = spawnSync(process.execPath, [pathMod.join(root, "verify-seal-offline.mjs")], {
    encoding: "utf8", cwd: pathMod.join(root, ".."),
  });
  assert("offline seal verify exits 0", offline.status === 0 && /PASS/.test(offline.stdout || ""), String(offline.status));

  const habitsAfter = await req(A, "GET", "/api/organism/habits");
  assert("habits still locked after promote", habitsAfter.json?.habitsLocked === true || habitsAfter.json?.habits?.requireDryRunBeforeTick === true);
  const cfg2 = await req(A, "POST", "/api/organism/configure", { requireSpendCheck: false });
  assert("still cannot unlock spend-check", cfg2.status === 403);

  console.log("\nResult: " + passed + " passed, " + failed + " failed");
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(2); });
