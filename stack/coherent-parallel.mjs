#!/usr/bin/env node
/** Coherent parallel: dual node + external actuals + foreign-key seals. */
import http from "http";
import { createHash, randomUUID, generateKeyPairSync, sign, verify, createPrivateKey, createPublicKey } from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(__dirname, "data-coherent");
fs.mkdirSync(DATA, { recursive: true });

let privateKey, publicKey, PUBLIC_PEM, keyMode = "ephemeral";
if (process.env.SEAL_PRIVATE_PEM && process.env.SEAL_PUBLIC_PEM) {
  privateKey = createPrivateKey(process.env.SEAL_PRIVATE_PEM.replace(/\\n/g, "\n"));
  publicKey = createPublicKey(process.env.SEAL_PUBLIC_PEM.replace(/\\n/g, "\n"));
  PUBLIC_PEM = process.env.SEAL_PUBLIC_PEM.replace(/\\n/g, "\n");
  keyMode = "durable-env";
} else {
  const kp = generateKeyPairSync("ed25519");
  privateKey = kp.privateKey; publicKey = kp.publicKey;
  PUBLIC_PEM = publicKey.export({ type: "spki", format: "pem" });
}
fs.writeFileSync(path.join(DATA, "seal-public.pem"), PUBLIC_PEM);

function sealPayload(payload) {
  const body = JSON.stringify(payload);
  return { payload, body, signature: sign(null, Buffer.from(body), privateKey).toString("base64"), alg: "ed25519" };
}
function verifySeal(sealed) {
  try { return verify(null, Buffer.from(sealed.body), publicKey, Buffer.from(sealed.signature, "base64")); } catch { return false; }
}
function json(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
  res.end(JSON.stringify(obj, null, 2));
}
function readBody(req) {
  return new Promise((r) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => { try { r(d ? JSON.parse(d) : {}); } catch { r({}); } }); });
}
async function fetchJSON(url, init) {
  try {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(4000) });
    let body = null; try { body = await res.json(); } catch {}
    return { ok: res.ok, status: res.status, body };
  } catch (e) { return { ok: false, status: 0, body: { error: e.message } }; }
}

function makeNode(nodeId, basePort) {
  const ports = { institution: basePort + 1, federation: basePort + 2, portfolio: basePort + 3, attest: basePort + 4, treasury: basePort + 5, tight: basePort + 11 };
  const state = { nodeId, ticks: 0, programs: [], actuals: [], seals: [], runway: 10, lastDryRunAt: null, lastDryRunOk: null, peerUrl: null };
  const HABITS_LOCKED = process.env.HABITS_UNLOCK !== "1";
  const config = { requireDryRunBeforeTick: true, requireSpendCheck: true, minRunway: 0.001 };
  function digest() {
    const body = { version: "trinity-coherent-v1", nodeId, habitsLocked: HABITS_LOCKED, habits: { requireDryRunBeforeTick: config.requireDryRunBeforeTick, requireSpendCheck: config.requireSpendCheck } };
    return { ...body, digest: createHash("sha256").update(JSON.stringify(body)).digest("hex") };
  }
  function start(port, handler) {
    return http.createServer(async (req, res) => {
      if (req.method === "OPTIONS") return json(res, 204, {});
      const u = (req.url || "/").split("?")[0];
      try { await handler(req, res, u); } catch (e) { json(res, 500, { error: e.message }); }
    }).listen(port, "127.0.0.1");
  }
  const servers = [];
  servers.push(start(ports.institution, async (req, res, u) => {
    if (u === "/health") return json(res, 200, { ok: true, system: "institution", nodeId, ticks: state.ticks });
    if (u === "/api/institution/tick" && req.method === "POST") {
      state.ticks++;
      const topic = `${nodeId} chamber #${state.ticks}`;
      const prog = { id: "p-" + randomUUID().slice(0, 8), title: topic, nodeId, createdAt: Date.now() };
      state.programs.push(prog);
      return json(res, 200, { tick: state.ticks, chamber: { topic }, program: prog, nodeId });
    }
    json(res, 404, { error: "not found" });
  }));
  servers.push(start(ports.federation, async (req, res, u) => {
    if (u === "/health") return json(res, 200, { ok: true, system: "federation", nodeId });
    if (u === "/api/federation/adoption") return json(res, 200, { nodeId, localCount: state.programs.length, peerUrl: state.peerUrl });
    if (u === "/api/programs") return json(res, 200, state.programs);
    if (u === "/api/federation/pull" && req.method === "POST") {
      const body = await readBody(req);
      const peer = body.peerUrl || state.peerUrl;
      if (!peer) return json(res, 400, { error: "peerUrl required" });
      const r = await fetchJSON(peer.replace(/\/$/, "") + "/api/programs");
      let added = 0;
      if (r.ok && Array.isArray(r.body)) for (const p of r.body) if (!state.programs.find((x) => x.id === p.id)) { state.programs.push({ ...p, adoptedFrom: peer }); added++; }
      return json(res, 200, { added, programs: state.programs.length, peer });
    }
    json(res, 404, { error: "not found" });
  }));
  servers.push(start(ports.portfolio, async (req, res, u) => {
    if (u === "/health") return json(res, 200, { ok: true, system: "portfolio", nodeId, actuals: state.actuals.length });
    if (u === "/api/portfolio/rank") return json(res, 200, state.programs.map((p) => ({ ...p, fundingMultiplier: 1 })));
    if (u === "/api/portfolio/actual" && req.method === "POST") {
      const body = await readBody(req);
      const src = String(body.source || "").trim();
      const banned = ["self", "organism", "internal", "mock", "test", "auto"];
      if (body.actual == null || !src) return json(res, 400, { error: "actual and source required" });
      if (banned.includes(src.toLowerCase())) return json(res, 400, { error: "source cannot be self/organism/internal/mock/test/auto", source: src });
      const entry = { id: "act-" + randomUUID().slice(0, 8), programId: body.programId || null, predicted: body.predicted != null ? Number(body.predicted) : null, actual: Number(body.actual), source: src, note: body.note || null, nodeId, ts: Date.now(), external: true };
      state.actuals.push(entry);
      let brier = null; if (entry.predicted != null) brier = (entry.predicted - entry.actual) ** 2;
      return json(res, 200, { ok: true, entry, brier, totalActuals: state.actuals.length });
    }
    if (u === "/api/portfolio/actuals") return json(res, 200, state.actuals);
    json(res, 404, { error: "not found" });
  }));
  servers.push(start(ports.attest, async (req, res, u) => {
    if (u === "/health") return json(res, 200, { ok: true, system: "attest", nodeId, seals: state.seals.length });
    if (u === "/api/attested") return json(res, 200, state.seals);
    json(res, 404, { error: "not found" });
  }));
  servers.push(start(ports.treasury, async (req, res, u) => {
    if (u === "/health") return json(res, 200, { ok: true, system: "treasury", nodeId, balance: state.runway });
    if (u === "/api/treasury") return json(res, 200, { balanceTokenHours: state.runway });
    if (u === "/api/treasury/spend-check" && req.method === "POST") {
      const body = await readBody(req);
      const cost = Number(body.costTokenHours) || 0.001;
      return json(res, 200, { allowed: state.runway >= cost, balance: state.runway, cost });
    }
    json(res, 404, { error: "not found" });
  }));
  servers.push(start(ports.tight, async (req, res, u) => {
    if (u === "/health") return json(res, 200, { ok: true, system: "tight-binding", nodeId, habitsLocked: HABITS_LOCKED, digest: digest().digest.slice(0, 12), keyMode });
    if (u === "/api/organism/habits") return json(res, 200, { nodeId, habitsLocked: HABITS_LOCKED, habits: config });
    if (u === "/api/organism/constitution") return json(res, 200, digest());
    if (u === "/api/organism/constitution/compare" && req.method === "POST") {
      const body = await readBody(req); const local = digest();
      return json(res, 200, { match: body.digest === local.digest, local: local.digest, peer: body.digest || null });
    }
    if (u === "/api/organism/dry-run" && req.method === "POST") {
      const t = await fetchJSON(`http://127.0.0.1:${ports.treasury}/api/treasury`);
      const pass = t.ok && (t.body?.balanceTokenHours ?? 0) >= config.minRunway;
      state.lastDryRunAt = Date.now(); state.lastDryRunOk = pass;
      return json(res, 200, { dryRun: true, wouldAllow: pass, nodeId });
    }
    if (u === "/api/organism/tick" && req.method === "POST") {
      if (config.requireDryRunBeforeTick) {
        const fresh = state.lastDryRunAt && Date.now() - state.lastDryRunAt < 60000 && state.lastDryRunOk;
        if (!fresh) return json(res, 403, { allowed: false, reason: "no fresh dry-run", nodeId });
      }
      if (config.requireSpendCheck) {
        const sc = await fetchJSON(`http://127.0.0.1:${ports.treasury}/api/treasury/spend-check`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ costTokenHours: 0.001 }) });
        if (!sc.body?.allowed) return json(res, 403, { allowed: false, reason: "spend-check failed", nodeId });
      }
      const up = await fetchJSON(`http://127.0.0.1:${ports.institution}/api/institution/tick`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      state.runway = Math.max(0, state.runway - 0.001);
      const sealed = sealPayload({ nodeId, tick: state.ticks, chamber: up.body?.chamber || null, digest: digest().digest, runway: state.runway, ts: Date.now() });
      const ok = verifySeal(sealed);
      state.seals.push({ id: "seal-" + randomUUID().slice(0, 8), ...sealed, verifiedLocally: ok });
      fs.writeFileSync(path.join(DATA, `last-seal-${nodeId}.json`), JSON.stringify({ body: sealed.body, signature: sealed.signature, alg: "ed25519", nodeId, ts: Date.now() }, null, 2));
      return json(res, 200, { allowed: true, nodeId, upstream: up.body, runway: state.runway, seal: { signature: sealed.signature, body: sealed.body, verifiedLocally: ok } });
    }
    if (u === "/api/organism/promote" && req.method === "POST") {
      if (state.actuals.length === 0) return json(res, 403, { allowed: false, reason: "no external actual", nodeId });
      const claim = String((await readBody(req)).claim || "governed promotion");
      const sealed = sealPayload({ type: "promote", nodeId, claim, actualCount: state.actuals.length, digest: digest().digest, ts: Date.now() });
      const ok = verifySeal(sealed);
      state.seals.push({ id: "seal-" + randomUUID().slice(0, 8), ...sealed, verifiedLocally: ok });
      fs.writeFileSync(path.join(DATA, `last-seal-${nodeId}.json`), JSON.stringify({ body: sealed.body, signature: sealed.signature, alg: "ed25519", nodeId, ts: Date.now() }, null, 2));
      return json(res, 200, { allowed: true, nodeId, claim, actuals: state.actuals.length, seal: { signature: sealed.signature, body: sealed.body, verifiedLocally: ok } });
    }
    if (u === "/api/organism/configure" && req.method === "POST") {
      const body = await readBody(req);
      if (HABITS_LOCKED && (body.requireDryRunBeforeTick === false || body.requireSpendCheck === false)) return json(res, 403, { error: "habits locked", habitsLocked: true });
      return json(res, 200, { config, habitsLocked: HABITS_LOCKED });
    }
    if (u === "/api/seal/verify" && req.method === "POST") {
      const body = await readBody(req);
      if (!body.body || !body.signature) return json(res, 400, { error: "body and signature required" });
      return json(res, 200, { valid: verifySeal({ body: body.body, signature: body.signature }), nodeId });
    }
    if (u === "/api/seal/public") return json(res, 200, { publicKeyPem: PUBLIC_PEM, path: path.join(DATA, "seal-public.pem"), keyMode });
    json(res, 404, { error: "not found", path: u });
  }));
  return { nodeId, ports, state, servers, digest };
}

const nodeA = makeNode("node-A", 4200);
const nodeB = makeNode("node-B", 4300);
nodeA.state.peerUrl = `http://127.0.0.1:${nodeB.ports.federation}`;
nodeB.state.peerUrl = `http://127.0.0.1:${nodeA.ports.federation}`;
console.log("Trinity COHERENT PARALLEL keyMode=" + keyMode);
console.log("  Node A tight:" + nodeA.ports.tight + "  Node B tight:" + nodeB.ports.tight);
console.log("  Tests: node stack/test-coherent.mjs");
