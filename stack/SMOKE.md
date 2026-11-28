# Trinity Smoke Constellation

Pure-JS seven-service stack with tight binding.

## Features
- 7 ports: institution 4201, federation 4202, portfolio 4203, attest 4204, treasury 4205, loose 4210, tight 4211
- Governed daemon (POST /api/organism/daemon/start)
- Closed-loop seeding: each promotion enqueues a derived open question
- Runway burn + treasury credit
- **Human veto** (POST /api/organism/veto) — stops daemon, fails veto gate, blocks promotions
- Clear veto (POST /api/organism/veto/clear) to resume

## Quick start
```bash
node stack/smoke-servers.mjs
curl -X POST http://127.0.0.1:4211/api/organism/daemon/start
curl http://127.0.0.1:4211/api/organism/status
curl -X POST http://127.0.0.1:4211/api/organism/veto
curl http://127.0.0.1:4211/api/organism/gates
curl -X POST http://127.0.0.1:4211/api/organism/veto/clear
```

## Gates (order)
1. veto (human)
2. treasury (runway)
3. portfolio (multipliers)
4. federation
5. attestation
6. marketplace

Fail closed. See `stack/smoke-servers.mjs`.
