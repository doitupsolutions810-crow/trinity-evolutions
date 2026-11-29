#!/usr/bin/env node
/**
 * Trinity Evolutions - attach all layers in parallel, coherently.
 * Zero-dep stand-ins for five layers + tight organism with locked habits.
 *   node stack/attach-all.mjs
 *   node stack/test-refusal.mjs
 */
import http from "http";
import { createHash, randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const DATA = path.join(ROOT, "stack", "data-attached");
fs.mkdirSync(DATA, { recursive: true });

const HABITS_LOCKED = process.env.HABITS_UNLOCK !== "1";
const DRY_RUN_MAX_AGE_MS = 60_000;
const CONSTITUTION_VERSION = "trinity-tight-habits-v1";

function json(res, code, obj) {
  const b = JSON.stringify(obj, null, 2);
  res.writeHead(code, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
  res.end(b);
}
function readBody(req) {
  return new Promise((resolve) => {
    let d = "";
    req.on("data", (c) => (d += c));
    req.on("end", () => { try { resolve(d ? JSON.parse(d) : {}); } catch { resolve({}); } });
  });
}
function ledger(file, entry) {
  fs.appendFileSync(file, JSON.stringify({ ...entry, ts: Date.now() }) + "\n");
}
async function fetchJSON(url, init) {
  try {
    const r = await fetch(url, { ...init, signal: AbortSignal.timeout(5000) });
    let body = null;
    try { body = await r.json(); } catch { body = null; }
    return { ok: r.ok, status: r.status, body };
  } catch (e) {
    return { ok: false, status: 0, body: { error: e?.message } };
  }
}

const institution = { ticks: 0, programs: [], vetoed: [] };
const federation = { nodeId: "node-attached-alpha", peers: [], programs: [] };
const portfolio = { entries: [], programs: [] };
const attest = { drafts: [], attested: [], ledger: [] };
const treasury = {
  balanceTokenHours: 10,
  envelopes: { pursue: 5, revisit: 2, park: 0.5 },
  credits: [{ ts: Date.now(), amount: 10, note: "genesis" }],
};

function startInstitution(port) {
  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") return json(res, 204, {});
    const u = req.url?.split("?")[0] || "/";
    if (u === "/health") return json(res, 200, { ok: true, system: "persistent-institution", ticks: institution.ticks, programs: institution.programs.length });
    if (u === "/api/institution/status") return json(res, 200, { ticks: institution.ticks, programs: institution.programs.length, vetoed: institution.vetoed });
    if (u === "/api/institution/curriculum") return json(res, 200, { topicBias: "coherent multi-layer inquiry", sampleSize: institution.programs.length, suggestion: "hold course" });
    if (u === "/api/institution/tick" && req.method === "POST") {
      institution.ticks++;
      const topic = `Attached chamber tick #${institution.ticks}`;
      const prog = { id: "prog-" + randomUUID().slice(0, 8), title: topic, stance: "revisit", createdAt: Date.now() };
      institution.programs.push(prog);
      portfolio.programs.push({ ...prog, fundingMultiplier: 1, confidence: 0.55 });
      return json(res, 200, { tick: institution.ticks, chamber: { id: "ch-" + randomUUID().slice(0, 8), topic }, promoted: [prog] });
    }
    if (u === "/api/institution/promote-gate" && req.method === "POST") {
      const body = await readBody(req);
      const title = String(body.title || "");
      if (title.length < 12) return json(res, 400, { allowed: false, reason: "title below quality floor" });
      return json(res, 200, { allowed: true, title });
    }
    json(res, 404, { error: "institution: not found", path: u });
  }).listen(port);
}

function startFederation(port) {
  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") return json(res, 204, {});
    const u = req.url?.split("?")[0] || "/";
    if (u === "/health") return json(res, 200, { ok: true, system: "federated-network", nodeId: federation.nodeId, programs: federation.programs.length });
    if (u === "/api/federation/status") return json(res, 200, { nodeId: federation.nodeId, peerCount: federation.peers.length, programs: federation.programs.length });
    if (u === "/api/federation/adoption") return json(res, 200, { nodeId: federation.nodeId, localCount: federation.programs.length, remoteCount: 0, adoptionRate: 0 });
    if (u === "/api/programs") return json(res, 200, federation.programs);
    json(res, 404, { error: "federation: not found", path: u });
  }).listen(port);
}

function startPortfolio(port) {
  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") return json(res, 204, {});
    const u = req.url?.split("?")[0] || "/";
    if (u === "/health") return json(res, 200, { ok: true, system: "calibrated-portfolio", programs: portfolio.programs.length, brierEntries: portfolio.entries.length });
    if (u === "/api/portfolio/rank") return json(res, 200, portfolio.programs.map((p) => ({ ...p, fundingMultiplier: p.fundingMultiplier ?? 1, stance: p.stance || "revisit" })));
    if (u === "/api/portfolio/brier") return json(res, 200, { totalPrograms: portfolio.programs.length, scored: portfolio.entries.length, meanBrier: null });
    json(res, 404, { error: "portfolio: not found", path: u });
  }).listen(port);
}

function startAttest(port) {
  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") return json(res, 204, {});
    const u = req.url?.split("?")[0] || "/";
    if (u === "/health") return json(res, 200, { ok: true, system: "attested-agent", attested: attest.attested.length });
    if (u === "/api/attested") return json(res, 200, attest.attested);
    if (u === "/api/attested/graph") return json(res, 200, { nodes: attest.attested.map((a) => ({ id: a.id, status: a.status })), edges: [] });
    json(res, 404, { error: "attest: not found", path: u });
  }).listen(port);
}

function startTreasury(port) {
  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") return json(res, 204, {});
    const u = req.url?.split("?")[0] || "/";
    if (u === "/health") return json(res, 200, { ok: true, system: "self-funding", treasury: treasury.balanceTokenHours });
    if (u === "/api/treasury") return json(res, 200, { balanceTokenHours: treasury.balanceTokenHours, burnLast24h: 0, runwayDays: null, credits: treasury.credits.slice(-5) });
    if (u === "/api/treasury/envelopes") return json(res, 200, { envelopes: treasury.envelopes, balance: treasury.balanceTokenHours });
    if (u === "/api/treasury/spend-check" && req.method === "POST") {
      const body = await readBody(req);
      const stance = body.stance || "revisit";
      const cost = Number(body.costTokenHours) || 0.001;
      const cap = treasury.envelopes[stance] ?? 2;
      const allowed = treasury.balanceTokenHours >= cost && cost <= cap && stance !== "park";
      return json(res, 200, { allowed, stance, cost, cap, balance: treasury.balanceTokenHours, reason: allowed ? "within envelope" : "blocked by envelope or balance" });
    }
    json(res, 404, { error: "treasury: not found", path: u });
  }).listen(port);
}

const config = {
  minRunwayTokenHours: 0.001,
  minFundingMultiplier: 0.85,
  requireAttestationToPromote: true,
  requireAttestationToList: true,
  blockRefutedRemoteAdoption: true,
  requireDryRunBeforeTick: true,
  requireSpendCheck: true,
  requirePromoteGate: true,
  defaultSpendStance: "revisit",
  defaultSpendCostTokenHours: 0.001,
};
let lastDryRunAt = null;
let lastDryRunWouldAllow = null;
const organismLedger = path.join(DATA, "organism.jsonl");

function constitutionBody() {
  return {
    version: CONSTITUTION_VERSION,
    habitsLocked: HABITS_LOCKED,
    habits: { requireDryRunBeforeTick: config.requireDryRunBeforeTick, requireSpendCheck: config.requireSpendCheck, requirePromoteGate: config.requirePromoteGate },
    gates: { minRunwayTokenHours: config.minRunwayTokenHours, minFundingMultiplier: config.minFundingMultiplier, requireAttestationToPromote: config.requireAttestationToPromote, requireAttestationToList: config.requireAttestationToList, blockRefutedRemoteAdoption: config.blockRefutedRemoteAdoption },
    spend: { defaultSpendStance: config.defaultSpendStance, defaultSpendCostTokenHours: config.defaultSpendCostTokenHours },
    dryRunMaxAgeMs: DRY_RUN_MAX_AGE_MS,
    attached: { institution: 4201, federation: 4202, portfolio: 4203, attest: 4204, treasury: 4205 },
  };
}
function constitutionDigest() {
  const body = constitutionBody();
  return { ...body, digest: createHash("sha256").update(JSON.stringify(body)).digest("hex"), exportedAt: Date.now() };
}

function startTight(port) {
  const URLS = {
    institution: "http://127.0.0.1:4201",
    federation: "http://127.0.0.1:4202",
    portfolio: "http://127.0.0.1:4203",
    attest: "http://127.0.0.1:4204",
    treasury: "http://127.0.0.1:4205",
  };
  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") return json(res, 204, {});
    const u = req.url?.split("?")[0] || "/";
    if (u === "/health") return json(res, 200, { ok: true, system: "tight-binding-attached", habitsLocked: HABITS_LOCKED, digest: constitutionDigest().digest.slice(0, 12), layers: Object.keys(URLS) });
    if (u === "/api/organism/habits") return json(res, 200, { habitsLocked: HABITS_LOCKED, habits: { requireDryRunBeforeTick: config.requireDryRunBeforeTick, requireSpendCheck: config.requireSpendCheck, requirePromoteGate: config.requirePromoteGate }, dryRun: { lastAt: lastDryRunAt, wouldAllow: lastDryRunWouldAllow, maxAgeMs: DRY_RUN_MAX_AGE_MS, fresh: lastDryRunAt != null && Date.now() - lastDryRunAt <= DRY_RUN_MAX_AGE_MS }, attached: true });
    if (u === "/api/organism/constitution") return json(res, 200, constitutionDigest());
    if (u === "/api/organism/dry-run" && req.method === "POST") {
      const [t, p, f, a] = await Promise.all([
        fetchJSON(URLS.treasury + "/api/treasury"),
        fetchJSON(URLS.portfolio + "/api/portfolio/rank"),
        fetchJSON(URLS.federation + "/api/federation/adoption"),
        fetchJSON(URLS.attest + "/health"),
      ]);
      const gates = [
        { gate: "treasury", pass: t.ok && (t.body?.balanceTokenHours ?? 0) >= config.minRunwayTokenHours, reason: t.ok ? `runway ${t.body?.balanceTokenHours}` : "treasury down" },
        { gate: "portfolio", pass: p.ok, reason: p.ok ? "portfolio reachable" : "portfolio down" },
        { gate: "federation", pass: true, reason: f.ok ? "federation reachable" : "federation soft" },
        { gate: "attestation", pass: a.ok, reason: a.ok ? "attest reachable" : "attest down" },
      ];
      const allPass = gates.every((g) => g.pass);
      lastDryRunAt = Date.now();
      lastDryRunWouldAllow = allPass;
      ledger(organismLedger, { type: "dry_run", wouldAllow: allPass, gates });
      return json(res, 200, { binding: "tight", dryRun: true, wouldAllow: allPass, active: gates, validForMs: DRY_RUN_MAX_AGE_MS, attached: true });
    }
    if (u === "/api/organism/tick" && req.method === "POST") {
      const habits = [];
      if (config.requireDryRunBeforeTick) {
        const fresh = lastDryRunAt != null && Date.now() - lastDryRunAt <= DRY_RUN_MAX_AGE_MS;
        const pass = fresh && lastDryRunWouldAllow === true;
        habits.push({ name: "dry_run", pass: !!pass, reason: !fresh ? "no fresh dry-run" : lastDryRunWouldAllow ? "dry-run would allow" : "last dry-run would block" });
      }
      if (config.requireSpendCheck) {
        const sc = await fetchJSON(URLS.treasury + "/api/treasury/spend-check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ stance: config.defaultSpendStance, costTokenHours: config.defaultSpendCostTokenHours }) });
        habits.push({ name: "spend_check", pass: !!(sc.ok && sc.body?.allowed), reason: sc.body?.reason || "spend-check failed" });
      }
      if (!habits.every((h) => h.pass)) {
        ledger(organismLedger, { type: "tick_blocked_habit", habits });
        return json(res, 403, { binding: "tight", allowed: false, reason: "operational habit failed", habits });
      }
      const upstream = await fetchJSON(URLS.institution + "/api/institution/tick", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      treasury.balanceTokenHours = Math.max(0, treasury.balanceTokenHours - config.defaultSpendCostTokenHours);
      ledger(organismLedger, { type: "tick_allowed", habits, upstream: upstream.body });
      return json(res, 200, { binding: "tight", allowed: true, habits, upstream: upstream.body, treasury: treasury.balanceTokenHours, attached: true });
    }
    if (u === "/api/organism/configure" && req.method === "POST") {
      const body = await readBody(req);
      const rejected = [];
      for (const key of ["requireDryRunBeforeTick", "requireSpendCheck", "requirePromoteGate"]) {
        if (body[key] == null) continue;
        const next = !!body[key];
        if (HABITS_LOCKED && config[key] === true && next === false) { rejected.push(key); continue; }
        config[key] = next;
      }
      return json(res, 200, { config, habitsLocked: HABITS_LOCKED, rejected, note: rejected.length ? "Core habits locked. HABITS_UNLOCK=1 to disable." : undefined });
    }
    if (u === "/api/attached") {
      const layers = {};
      for (const [name, port] of Object.entries({ institution: 4201, federation: 4202, portfolio: 4203, attest: 4204, treasury: 4205, tight: 4211 })) {
        layers[name] = await fetchJSON(`http://127.0.0.1:${port}/health`);
      }
      return json(res, 200, { coherent: true, binding: "tight", habitsLocked: HABITS_LOCKED, layers, constitution: constitutionDigest() });
    }
    json(res, 404, { error: "tight: not found", path: u });
  }).listen(port);
}

const servers = [startInstitution(4201), startFederation(4202), startPortfolio(4203), startAttest(4204), startTreasury(4205), startTight(4211)];
if (!HABITS_LOCKED) {
  ledger(organismLedger, { type: "habits_unlock", reason: "HABITS_UNLOCK=1", pid: process.pid });
  console.warn("HABITS_UNLOCK=1 - habits may be disabled");
}
const dig = constitutionDigest().digest.slice(0, 12);
console.log("Trinity ATTACHED - all layers in parallel, coherently");
console.log("  Institution  :4201");
console.log("  Federation   :4202");
console.log("  Portfolio    :4203");
console.log("  Attest       :4204");
console.log("  Treasury     :4205");
console.log(`  Tight        :4211  habitsLocked=${HABITS_LOCKED} digest=${dig}...`);
console.log("");
console.log("  curl -X POST localhost:4211/api/organism/dry-run");
console.log("  curl -X POST localhost:4211/api/organism/tick");
console.log("  node stack/test-refusal.mjs");
process.on("SIGINT", () => { for (const s of servers) s.close(); process.exit(0); });
