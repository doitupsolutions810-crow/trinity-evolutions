#!/usr/bin/env node
/**
 * Pure-JS smoke constellation — no TypeScript, no tsx.
 * Boots all seven ports with the same API shapes the stack expects.
 * MOCK mode always on. Includes a continuous governed daemon loop.
 */
import { createServer } from "http";

const state = {
  ticks: 0,
  promoted: 0,
  blocked: 0,
  lastTickAt: null,
  lastResult: null,
  daemonRunning: false,
  daemonInterval: null,
  history: [],
  runway: 1.5,
  programs: [
    { id: "prog-demo", title: "calibration under adversarial pressure", stance: "pursue", multiplier: 1.25 },
  ],
};

function ledger(entry) {
  state.history.push({ ...entry, ts: Date.now() });
  if (state.history.length > 100) state.history.shift();
}

function evaluateGates() {
  const gates = [
    {
      gate: "treasury",
      pass: state.runway >= 0.001,
      reason: state.runway >= 0.001 ? "runway above floor" : "runway exhausted",
    },
    {
      gate: "portfolio",
      pass: state.programs.every((p) => p.multiplier >= 0.85),
      reason: "multipliers healthy",
    },
    {
      gate: "federation",
      pass: true,
      reason: "no local refutations",
    },
    {
      gate: "attestation",
      pass: true,
      reason: "quorum available",
    },
    {
      gate: "marketplace",
      pass: true,
      reason: "sealed claims only",
    },
  ];
  const allowed = gates.every((g) => g.pass);
  return { gates, allowed };
}

function doTick() {
  const { gates, allowed } = evaluateGates();
  state.ticks += 1;
  state.lastTickAt = Date.now();
  state.runway = Math.max(0, state.runway - 0.01);
  if (allowed) {
    state.promoted += 1;
    state.lastResult = "allowed";
    ledger({ type: "tick_allowed", tick: state.ticks, runway: state.runway });
  } else {
    state.blocked += 1;
    state.lastResult = "blocked";
    ledger({ type: "tick_blocked", tick: state.ticks, gates: gates.filter((g) => !g.pass) });
  }
  return {
    binding: "tight",
    allowed,
    tickId: "org-tick-" + state.ticks,
    gatesPassed: gates.filter((g) => g.pass).length,
    gatesFailed: gates.filter((g) => !g.pass).length,
    reason: allowed ? "all gates clear" : "one or more gates failed",
    runway: state.runway,
    ticks: state.ticks,
  };
}

function startDaemon(intervalMs = 5000) {
  if (state.daemonRunning) return { ok: false, reason: "already running" };
  state.daemonRunning = true;
  state.daemonInterval = setInterval(() => {
    const r = doTick();
    console.log(`[daemon] tick ${r.tickId} allowed=${r.allowed} runway=${r.runway.toFixed(3)}`);
    if (state.runway < 0.001) {
      stopDaemon();
      console.log("[daemon] halted — runway exhausted");
    }
  }, intervalMs);
  ledger({ type: "daemon_start", intervalMs });
  return { ok: true, intervalMs };
}

function stopDaemon() {
  if (state.daemonInterval) clearInterval(state.daemonInterval);
  state.daemonInterval = null;
  state.daemonRunning = false;
  ledger({ type: "daemon_stop" });
  return { ok: true };
}

const services = [
  {
    name: "institution",
    port: 4201,
    routes: {
      "/api/health": () => ({ ok: true, service: "institution", mode: "mock" }),
      "/api/institution/status": () => ({
        running: state.daemonRunning,
        queueDepth: state.programs.length,
        lastTick: state.lastTickAt,
        veto: false,
        ticks: state.ticks,
      }),
      "/api/institution/tick": () => {
        const r = doTick();
        return {
          ok: r.allowed,
          tickId: r.tickId,
          topic: state.programs[0]?.title || "open inquiry",
          promoted: r.allowed ? 1 : 0,
        };
      },
    },
  },
  {
    name: "federation",
    port: 4202,
    routes: {
      "/api/health": () => ({ ok: true, service: "federation", mode: "mock" }),
      "/api/federation/status": () => ({
        nodeId: "node-smoke",
        peerCount: 0,
        healthyCount: 0,
        inboxSize: 0,
      }),
      "/api/programs": () => state.programs,
    },
  },
  {
    name: "portfolio",
    port: 4203,
    routes: {
      "/api/health": () => ({ ok: true, service: "portfolio", mode: "mock" }),
      "/api/portfolio/summary": () => ({
        meanBrier: 0.12,
        wellCalibrated: 3,
        overconfident: 0,
        underconfident: 1,
      }),
      "/api/portfolio/scores": () =>
        state.programs.map((p) => ({
          id: p.id,
          mean: 0.08,
          fundingMultiplier: p.multiplier,
          label: "well_calibrated",
        })),
    },
  },
  {
    name: "attest",
    port: 4204,
    routes: {
      "/api/health": () => ({ ok: true, service: "attest", mode: "mock" }),
      "/api/attest/status": () => ({ seals: 1, pending: 0, quorum: 2 }),
      "/api/attest/claims": () => [
        { id: "claim-1", sealed: true, signers: ["human-a", "human-b"] },
      ],
    },
  },
  {
    name: "treasury",
    port: 4205,
    routes: {
      "/api/health": () => ({ ok: true, service: "treasury", mode: "mock" }),
      "/api/treasury/status": () => ({
        runwayTokenHours: state.runway,
        balance: state.runway * 8,
        breakEven: 0.02,
        ticks: state.ticks,
      }),
      "/api/treasury/credit": () => {
        state.runway += 0.5;
        return { ok: true, credited: 0.5, runway: state.runway };
      },
    },
  },
  {
    name: "loose",
    port: 4210,
    routes: {
      "/api/health": () => ({ ok: true, service: "loose-binding", mode: "mock" }),
      "/api/tools": () => ({
        tools: ["institution", "federation", "portfolio", "attest", "treasury"],
        binding: "loose",
      }),
      "/api/status": () => ({
        binding: "loose",
        upstream: {
          institution: "ok",
          federation: "ok",
          portfolio: "ok",
          attest: "ok",
          treasury: "ok",
        },
      }),
    },
  },
  {
    name: "tight",
    port: 4211,
    routes: {
      "/api/health": () => ({ ok: true, service: "tight-binding", mode: "mock" }),
      "/api/organism/gates": () => {
        const { gates, allowed } = evaluateGates();
        return {
          binding: "tight",
          gates,
          allowed,
          config: {
            minRunwayTokenHours: 0.001,
            minFundingMultiplier: 0.85,
            requireAttestationToPromote: true,
          },
        };
      },
      "/api/organism/tick": () => doTick(),
      "/api/organism/status": () => ({
        lastTickResult: state.lastResult,
        lastTickAt: state.lastTickAt,
        promotedCount: state.promoted,
        blockedCount: state.blocked,
        ticks: state.ticks,
        runway: state.runway,
        daemonRunning: state.daemonRunning,
      }),
      "/api/organism/daemon/start": () => startDaemon(3000),
      "/api/organism/daemon/stop": () => stopDaemon(),
      "/api/organism/history": () => state.history.slice(-20),
    },
  },
];

function handle(req, res, routes) {
  const url = new URL(req.url || "/", `http://${req.headers.host}`);
  const path = url.pathname;
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }
  const fn = routes[path];
  if (!fn) {
    res.writeHead(404);
    res.end(JSON.stringify({ error: "not found", path }));
    return;
  }
  const body = fn(req);
  res.writeHead(200);
  res.end(JSON.stringify(body));
}

for (const svc of services) {
  const server = createServer((req, res) => handle(req, res, svc.routes));
  server.listen(svc.port, "0.0.0.0", () => {
    console.log(`[${svc.name}] :${svc.port}`);
  });
}

console.log("Trinity smoke constellation up — 7 services + governed daemon");
console.log("  POST /api/organism/daemon/start  — continuous ticks every 3s");
console.log("  POST /api/organism/tick          — single governed tick");
console.log("  GET  /api/organism/status        — live counters");
