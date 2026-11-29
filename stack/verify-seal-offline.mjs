#!/usr/bin/env node
/** Offline seal verify - does NOT import or contact the organism. */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createPublicKey, verify } from "crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(__dirname, "data-coherent");
const sealPath = process.argv[2] || path.join(DATA, "last-seal-node-A.json");
const pubPath = process.argv[3] || path.join(DATA, "seal-public.pem");

if (!fs.existsSync(sealPath)) { console.error("FAIL  seal file missing: " + sealPath); process.exit(2); }
if (!fs.existsSync(pubPath)) { console.error("FAIL  public key missing: " + pubPath); process.exit(2); }

const sealed = JSON.parse(fs.readFileSync(sealPath, "utf8"));
const pem = fs.readFileSync(pubPath, "utf8");
if (!sealed.body || !sealed.signature) { console.error("FAIL  seal must have body + signature"); process.exit(2); }

let valid = false;
try {
  const key = createPublicKey(pem);
  valid = verify(null, Buffer.from(sealed.body), key, Buffer.from(sealed.signature, "base64"));
} catch (e) {
  console.error("FAIL  verify error: " + e.message);
  process.exit(1);
}
if (valid) {
  console.log("PASS  seal valid (offline)");
  process.exit(0);
} else {
  console.log("FAIL  seal invalid");
  process.exit(1);
}
