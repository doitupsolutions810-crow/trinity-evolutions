# Smoke + refusal

```bash
node stack/attach-all.mjs          # boot
node stack/test-refusal.mjs        # 8 refusal assertions
# or legacy smoke constellation:
node stack/smoke-servers.mjs
```

Refusal contract: tick without dry-run must 403; configure cannot unlock habits without HABITS_UNLOCK=1.
