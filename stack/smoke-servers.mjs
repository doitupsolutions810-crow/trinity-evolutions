#!/usr/bin/env node
/**
 * Pure-JS smoke constellation — no TypeScript, no tsx.
 * Boots all seven ports with the same API shapes the stack expects.
 * MOCK mode always on.
 */
import http from "http";
import { createServer } from "http";

const services = [
  {
    name: "institution",
    port: 4201,
    routes: {
      "/api/health": () => ({ ok: true, service: "institution", mode: "mock" }),
      "/api/institution/status": () => ({
        running: true,
        queueDepth: 2,
        lastTick: Date.now(),
        veto: false,
      }),
      "/api/institution/tick": () => ({
        ok: true,
        tickId: "tick-" + Date.now(),
        topic: "mock continuous inquiry",
        promoted: 1,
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
      "/api/programs": () => [],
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
      "/api/portfolio/scores": () => [
        { id: "prog-demo", mean: 0.08, fundingMultiplier: 1.25, label: "well_calibrated" },
      ],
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
        runwayTokenHours: 1.5,
        balance: 12.4,
        breakEven: 0.02,
      }),
      "/api/treasury/credit": () => ({ ok: true, credited: 0.1 }),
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
      "/api/organism/gates": () => ({
        binding: "tight",
        gates: [
          { gate: "treasury", pass: true, reason: "runway above floor" },
          { gate: "portfolio", pass: true, reason: "multipliers healthy" },
          { gate: "federation", pass: true, reason: "no local refutations" },
          { gate: "attestation", pass: true, reason: "quorum available" },
          { gate: "marketplace", pass: true, reason: "sealed claims only" },
        ],
        config: {
          minRunwayTokenHours: 0.001,
          minFundingMultiplier: 0.85,
          requireAttestationToPromote: true,
        },
      }),
      "/api/organism/tick": () => ({
        binding: "tight",
        allowed: true,
        tickId: "org-tick-" + Date.now(),
        gatesPassed: 5,
        gatesFailed: 0,
        reason: "all gates clear",
      }),
      "/api/organism/status": () => ({
        lastTickResult: "allowed",
        promotedCount: 1,
        blockedCount: 0,
      }),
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

const servers = [];
for (const svc of services) {
  const server = createServer((req, res) => handle(req, res, svc.routes));
  server.listen(svc.port, "0.0.0.0", () => {
    console.log(`[${svc.name}] listening on :${svc.port}`);
  });
  servers.push(server);
}

console.log("Trinity smoke constellation up — 7 services, MOCK always on");
console.log("Smoke: curl localhost:4211/api/organism/gates");
console.log("       curl -X POST localhost:4211/api/organism/tick");
