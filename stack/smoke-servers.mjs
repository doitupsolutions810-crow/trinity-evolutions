#!/usr/bin/env node
/**
 * Trinity smoke constellation — pure JS, no TypeScript.
 * Seven services + governed daemon + closed-loop seeding.
 * Each allowed promotion enqueues a derived open question as the next topic.
 */
import { createServer } from "http";

const TOPICS = [
  "calibration under adversarial pressure",
  "where divergence collapses too fast",
  "evidence that novelty is being gamed",
  "treasury constraint vs research ambition",
  "cross-node refutation lag",
  "when Brier scores stop moving",
  "attestation quorum capture risk",
  "self-funding incentive vs honesty",
];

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
  queue: [...TOPICS],
  currentTopic: TOPICS[0],
  programs: [
    {
      id: "prog-demo",
      title: TOPICS[0],
      stance: "pursue",
      multiplier: 1.25,
      openQuestions: [],
    },
  ],
  seedCount: 0,
};

function ledger(entry) {
  state.history.push({ ...entry, ts: Date.now() });
  if (state.history.length > 120) state.history.shift();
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
  return { gates, allowed: gates.every((g) => g.pass) };
}

function deriveSeed(topic, tick) {
  const stems = [
    "what would falsify: " + topic,
    "cost of being wrong about: " + topic,
    "who benefits if " + topic + " is overclaimed",
    "minimal evidence for: " + topic,
    "next measurement for: " + topic,
  ];
  return stems[tick % stems.length];
}

function doTick() {
  const { gates, allowed } = evaluateGates();
  state.ticks += 1;
  state.lastTickAt = Date.now();
  state.runway = Math.max(0, +(state.runway - 0.01).toFixed(4));

  let seeded = null;
  if (allowed) {
    state.promoted += 1;
    state.lastResult = "allowed";

    const seed = deriveSeed(state.currentTopic, state.ticks);
    state.queue.push(seed);
    state.seedCount += 1;
    seeded = seed;

    if (state.queue.length > 1) {
      state.queue.shift();
      state.currentTopic = state.queue[0] || state.currentTopic;
    }

    if (state.promoted % 5 === 0) {
      const id = "prog-" + state.promoted;
      state.programs.push({
        id,
        title: state.currentTopic.slice(0, 80),
        stance: "pursue",
        multiplier: 1.1,
        openQuestions: [seed],
      });
      if (state.programs.length > 20) state.programs.shift();
    }

    ledger({
      type: "tick_allowed",
      tick: state.ticks,
      runway: state.runway,
      topic: state.currentTopic,
      seeded,
    });
  } else {
    state.blocked += 1;
    state.lastResult = "blocked";
    ledger({
      type: "tick_blocked",
      tick: state.ticks,
      gates: gates.filter((g) => !g.pass).map((g) => g.gate),
    });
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
    topic: state.currentTopic,
    seeded,
    queueDepth: state.queue.length,
  };
}

function startDaemon(intervalMs = 3000) {
  if (state.daemonRunning) return { ok: false, reason: "already running" };
  state.daemonRunning = true;
  state.daemonInterval = setInterval(() => {
    const r = doTick();
    console.log(
      "[daemon] " + r.tickId + " allowed=" + r.allowed + " runway=" + r.runway +
      ' topic="' + (r.topic || "").slice(0, 40) + '" seeded=' + (r.seeded ? "yes" : "no")
    );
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
        queueDepth: state.queue.length,
        currentTopic: state.currentTopic,
        lastTick: state.lastTickAt,
        ticks: state.ticks,
        seedCount: state.seedCount,
      }),
      "/api/institution/tick": () => {
        const r = doTick();
        return {
          ok: r.allowed,
          tickId: r.tickId,
          topic: r.topic,
          promoted: r.allowed ? 1 : 0,
          seeded: r.seeded,
          queueDepth: r.queueDepth,
        };
      },
      "/api/institution/queue": () => ({
        current: state.currentTopic,
        queue: state.queue.slice(0, 15),
        seedCount: state.seedCount,
      }),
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
        wellCalibrated: Math.max(1, state.programs.length - 1),
        overconfident: 0,
        underconfident: 1,
        programCount: state.programs.length,
      }),
      "/api/portfolio/scores": () =>
        state.programs.map((p) => ({
          id: p.id,
          mean: 0.08,
          fundingMultiplier: p.multiplier,
          label: "well_calibrated",
          title: p.title,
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
        balance: +(state.runway * 8).toFixed(2),
        breakEven: 0.02,
        ticks: state.ticks,
      }),
      "/api/treasury/credit": () => {
        state.runway = +(state.runway + 0.5).toFixed(4);
        ledger({ type: "credit", amount: 0.5, runway: state.runway });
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
        currentTopic: state.currentTopic,
        queueDepth: state.queue.length,
        seedCount: state.seedCount,
        programCount: state.programs.length,
      }),
      "/api/organism/daemon/start": () => startDaemon(3000),
      "/api/organism/daemon/stop": () => stopDaemon(),
      "/api/organism/history": () => state.history.slice(-25),
    },
  },
];

function handle(req, res, routes) {
  const url = new URL(req.url || "/", "http://" + req.headers.host);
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
  res.writeHead(200);
  res.end(JSON.stringify(fn(req)));
}

for (const svc of services) {
  const server = createServer((req, res) => handle(req, res, svc.routes));
  server.on("error", (err) => {
    console.error("[" + svc.name + "] " + err.message);
  });
  server.listen(svc.port, "0.0.0.0", () => {
    console.log("[" + svc.name + "] :" + svc.port);
  });
}

console.log("Trinity constellation — 7 services + daemon + closed-loop seeding");
console.log("  POST /api/organism/daemon/start");
console.log("  GET  /api/institution/queue");
console.log("  GET  /api/organism/status");
