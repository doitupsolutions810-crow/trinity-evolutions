#!/usr/bin/env node
/** Durable-key ceremony smoke. Signs with a temp keypair, verifies with public key only, deletes temp dir. */
import { generateKeyPairSync, sign, verify, createPublicKey } from "crypto";
import fs from "fs";
import os from "os";
import path from "path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trinity-seal-"));
const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const pubPem = publicKey.export({ type: "spki", format: "pem" });
const privPem = privateKey.export({ type: "pkcs8", format: "pem" });
fs.writeFileSync(path.join(dir, "seal-public.pem"), pubPem);
fs.writeFileSync(path.join(dir, "seal-private.pem"), privPem, { mode: 0o600 });

const body = JSON.stringify({ type: "ceremony-smoke", ts: Date.now() });
const signature = sign(null, Buffer.from(body), privateKey).toString("base64");
const ok = verify(null, Buffer.from(body), createPublicKey(fs.readFileSync(path.join(dir, "seal-public.pem"), "utf8")), Buffer.from(signature, "base64"));
const leaked = fs.readFileSync(path.join(dir, "seal-public.pem"), "utf8").includes("PRIVATE KEY");
fs.rmSync(dir, { recursive: true, force: true });
if (!ok || leaked) { console.error("FAIL durable key smoke", { ok, leaked }); process.exit(1); }
console.log("PASS durable key smoke (sign + public-only verify, temp dir removed)");
process.exit(0);
