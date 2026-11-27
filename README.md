# Trinity Evolutions

Catalog of the **Trinity research-organism** family under [doitupsolutions810-crow](https://github.com/doitupsolutions810-crow).

A three-agent Ollama research chamber evolved into five specialized layers, then into two binding modes that decide whether those layers are independent tools or one gated organism.

---

## Base chamber

| Repo | Visibility | Role |
|------|------------|------|
| [ollama-agent-trinity](https://github.com/doitupsolutions810-crow/ollama-agent-trinity) | Private | Three-agent chamber: Researcher / Critic / Synthesizer, CycleKernel traits, ledger, Brier, novelty, federation stubs, React UI |

---

## Five evolutionary layers

| # | Repo | Port | Focus |
|---|------|------|-------|
| 1 | [trinity-persistent-institution](https://github.com/doitupsolutions810-crow/trinity-persistent-institution) | 4201 | Continuous queue, daemon, human veto, auto-promotion |
| 2 | [trinity-federated-network](https://github.com/doitupsolutions810-crow/trinity-federated-network) | 4202 | Multi-node sync, conflict resolution, adoption rate |
| 3 | [trinity-calibrated-portfolio](https://github.com/doitupsolutions810-crow/trinity-calibrated-portfolio) | 4203 | Brier honesty, reliability diagram, adversarial audit |
| 4 | [trinity-attested-agent](https://github.com/doitupsolutions810-crow/trinity-attested-agent) | 4204 | Value-causal witnesses, quorum, next-refines chains |
| 5 | [trinity-self-funding](https://github.com/doitupsolutions810-crow/trinity-self-funding) | 4205 | Treasury, break-even, calibration-weighted marketplace |

---

## Two binding modes

| Repo | Port | Stance |
|------|------|--------|
| [trinity-loose-binding](https://github.com/doitupsolutions810-crow/trinity-loose-binding) | 4210 | Five independent tools. Operator decides. No automatic gates. |
| [trinity-tight-binding](https://github.com/doitupsolutions810-crow/trinity-tight-binding) | 4211 | One organism. Five enforceable gates. Fail closed. |

### Tight-binding rules

1. **Treasury** — no tick if runway is below floor  
2. **Portfolio** — block weak `pursue` lineages under multiplier floor  
3. **Federation** — respect local refutations when adopting remote claims  
4. **Attestation** — promote requires seal when configured  
5. **Marketplace** — list only sealed claims  

---

## Quick start (any layer)

```bash
git clone https://github.com/doitupsolutions810-crow/trinity-persistent-institution
cd trinity-persistent-institution/backend
npm install && MOCK=1 npm run dev
# curl -X POST localhost:4201/api/institution/tick
```

```bash
git clone https://github.com/doitupsolutions810-crow/trinity-tight-binding
cd trinity-tight-binding/backend
npm install && MOCK=1 npm run dev
# curl localhost:4211/api/organism/gates
# curl -X POST localhost:4211/api/organism/tick
```

Point loose/tight shells at live layer URLs via env:

```
INSTITUTION_URL=http://localhost:4201
FEDERATION_URL=http://localhost:4202
PORTFOLIO_URL=http://localhost:4203
ATTEST_URL=http://localhost:4204
TREASURY_URL=http://localhost:4205
```

---

## Design stance

No path claims certainty. Each system records exchange, ranking, attestation, or cost — never a final truth. Calibration and novelty jointly constrain what gets pursued; human judgment remains the outer loop.

Loose binding explores. Tight binding selects. The five layers supply the pressures.

---

## Related

- [trinity-core](https://github.com/doitupsolutions810-crow/trinity-core) — multi-agent control plane / Reality Forge
- [control12-workspace](https://github.com/doitupsolutions810-crow/control12-workspace) — CONTROL12 agent workspace
