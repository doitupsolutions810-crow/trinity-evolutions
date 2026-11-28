# Trinity Smoke Constellation

Pure-JS seven-service stack with tight binding.

## Features
- Ports: institution 4201, federation 4202, portfolio 4203, attest 4204, treasury 4205, loose 4210, tight 4211
- Governed daemon: `POST /api/organism/daemon/start`
- Closed-loop seeding: each promotion enqueues a derived open question
- Runway burn + `POST /api/treasury/credit`
- **Human veto**: `POST /api/organism/veto` / `POST /api/organism/veto/clear`
- **Adversarial audit**: `POST /api/organism/audit` parks a program and cuts multiplier to 0.6 (portfolio gate fails)

## Gates (order)
1. veto (human)
2. treasury (runway >= 0.001)
3. portfolio (all program multipliers >= 0.85)
4. federation
5. attestation
6. marketplace

## Quick start
```bash
node stack/smoke-servers.mjs

curl -X POST http://127.0.0.1:4211/api/organism/tick
curl -X POST http://127.0.0.1:4211/api/organism/audit   # parks program
curl http://127.0.0.1:4211/api/organism/gates           # portfolio fails
curl -X POST http://127.0.0.1:4211/api/organism/veto    # human halt
curl -X POST http://127.0.0.1:4211/api/organism/veto/clear
```

Full implementation: `stack/smoke-servers.mjs`
