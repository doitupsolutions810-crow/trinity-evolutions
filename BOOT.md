# Boot from clone

Zero-dependency constellation: five layers + tight organism with **locked habits**.

```bash
git clone https://github.com/doitupsolutions810-crow/trinity-evolutions
cd trinity-evolutions

# Terminal 1
node stack/attach-all.mjs

# Terminal 2
node stack/test-refusal.mjs
```

## CI

Every push to `main` runs `.github/workflows/refusal.yml`:

1. Boot `stack/attach-all.mjs`
2. Wait for `:4211/health`
3. Run `stack/test-refusal.mjs` (8 assertions)

A PR that softens dry-run-before-tick will fail the build.

## Expected local result

```
PASS  health ok
PASS  habitsLocked true
PASS  tick without dry-run -> 403
PASS  403 reason mentions dry-run
PASS  dry-run succeeds
PASS  tick with dry-run -> 200
PASS  configure cannot disable dry-run habit
PASS  constitution has digest
Result: 8 passed, 0 failed
```

## Ports

| Port | Service |
|------|---------|
| 4201 | Institution |
| 4202 | Federation |
| 4203 | Portfolio |
| 4204 | Attest |
| 4205 | Treasury |
| 4211 | Tight organism |

No npm install required for attach-all / test-refusal.
