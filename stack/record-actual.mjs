#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(__dirname, "data-coherent");
fs.mkdirSync(DATA, { recursive: true });
const LEDGER = path.join(DATA, "external-actuals.jsonl");
const banned = ["self", "organism", "internal", "mock", "test", "auto"];
const args = process.argv.slice(2);
function flag(name) { const i = args.indexOf("--" + name); return i >= 0 ? args[i + 1] : null; }
const actual = flag("actual");
const source = (flag("source") || "").trim();
const predicted = flag("predicted");
const note = flag("note");
if (actual == null || !source) { console.error("Usage: node stack/record-actual.mjs --actual 0.8 --source lab-name"); process.exit(2); }
if (banned.includes(source.toLowerCase())) { console.error("FAIL source banned:", source); process.exit(1); }
const entry = { id: "act-" + randomUUID().slice(0, 8), actual: Number(actual), predicted: predicted != null ? Number(predicted) : null, source, note: note || null, ts: Date.now(), external: true, recordedBy: "record-actual.mjs" };
fs.appendFileSync(LEDGER, JSON.stringify(entry) + "\n");
console.log("PASS recorded", entry.id, "source=" + source);
if (process.env.PORTFOLIO_URL) {
  fetch(process.env.PORTFOLIO_URL.replace(/\/$/, "") + "/api/portfolio/actual", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(entry) })
    .then((r) => { console.log("portfolio POST", r.status); process.exit(0); })
    .catch((e) => { console.warn("portfolio unreachable", e.message); process.exit(0); });
}
