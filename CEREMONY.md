# Ceremony and multi-host

## Public key (checked in)

`stack/keys/seal-public.pem` is in git. Private key is **not** — see `stack/keys/.gitignore`.

```bash
export SEAL_PRIVATE_PEM="$(cat stack/keys/seal-private.pem)"  # local only
# public loaded from stack/keys/seal-public.pem when SEAL_PRIVATE_PEM is set
node stack/coherent-parallel.mjs
```

## Multi-host

Host A:
```bash
NODE_MODE=single NODE_ID=node-A BASE_PORT=4200 node stack/coherent-parallel.mjs
```

Host B:
```bash
NODE_MODE=single NODE_ID=node-B BASE_PORT=4300 \
  PEER_FED_URL=http://host-a.example:4202 \
  node stack/coherent-parallel.mjs
```

## Weekly actual

```bash
node stack/record-actual.mjs --actual 0.8 --source lab-thermometer
node stack/check-weekly-actual.mjs
```

Scheduled workflow `.github/workflows/weekly-actual.yml` fails if the ledger has no non-banned actual in 7 days.
