# Boot from clone

Zero-dependency constellation: five layers + tight organism with **locked habits**.

```bash
git clone https://github.com/doitupsolutions810-crow/trinity-evolutions
cd trinity-evolutions

# Terminal 1 - boot all layers (Node 18+)
node stack/attach-all.mjs

# Terminal 2 - refusal contract
node stack/test-refusal.mjs
```

## Expected test result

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

No npm install required for `attach-all.mjs` / `test-refusal.mjs`.
