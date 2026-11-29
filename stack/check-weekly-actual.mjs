#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LEDGER = path.join(__dirname, "data-coherent", "external-actuals.jsonl");
const MAX_AGE_MS = (Number(process.env.MAX_AGE_DAYS) || 7) * 86400000;
const banned = ["self", "organism", "internal", "mock", "test", "auto"];
if (!fs.existsSync(LEDGER)) { console.error("FAIL no external-actuals.jsonl"); process.exit(1); }
const lines = fs.readFileSync(LEDGER, "utf8").trim().split("\n").filter(Boolean);
const now = Date.now();
const recent = [];
for (const line of lines) {
  try {
    const e = JSON.parse(line);
    if (!e.external || e.actual == null || !e.source) continue;
    if (banned.includes(String(e.source).toLowerCase())) continue;
    if (now - Number(e.ts) <= MAX_AGE_MS) recent.push(e);
  } catch {}
}
if (recent.length === 0) { console.error("FAIL no external actual in window"); process.exit(1); }
const last = recent[recent.length - 1];
console.log("PASS", recent.length, "actual(s); latest", last.source, last.actual);
process.exit(0);
