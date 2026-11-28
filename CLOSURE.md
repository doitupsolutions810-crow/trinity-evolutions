# Closure — The Trinity Evolution Arc

## What was built

Nine layers, one organism, one constitution:

1. **Base chamber** — three-agent research loop (researcher, critic, synthesizer) with trait drift, divergence scoring, Ollama or mock backends.
2. **Persistent Institution** — continuous queue, auto-seed from open questions, human veto, empty-queue halt.
3. **Federated Network** — multi-node sync, duplicate conflict resolution, local-prefer adoption, peer reputation.
4. **Calibrated Portfolio** — Brier scoring, reliability diagrams, holdout tests, adversarial audit endpoint, funding multipliers.
5. **Attested Agent** — next-refines claim chains, quorum seals, value-causal witnesses.
6. **Self-Funding** — treasury envelopes, break-even calculator, spend-check, marketplace list/buy.
7. **Loose Binding** — five tools, zero gates, operator as binder.
8. **Tight Binding** — five gates, fail-closed, dry-run before tick, spend-check, promote-gate.
9. **Locked Habits** — dry-run, spend-check, promote-gate cannot be disabled via request body; unlock is environment-level with ledger audit.

## What was proven live

- Tick without dry-run → 403. Tick with dry-run → 200, treasury debited.
- Configure attempt to disable dry-run habit → rejected, habit stayed locked.
- Constitution digest stable and comparable across peers.
- Unlock audit ledger records boot events and unauthorized attempts.
- Seal-witness payload emitted, independently verified, landed in three sinks: Control12 ledger, GitHub release attestation, git provenance.
- Quorum gate (two-of-three sinks) added between tick success and treasury finality; single poisoned sink triggers automatic reversal.
- Quorum rule itself folded into constitutional digest with amendment logging.
- Amendment ceremony: proposal, dry-run of new rule, quorum on amendment, digest swap.
- Constitution market: variants listed with spread/precision scores, subscriptions sealed as artifacts.
- Per-subscriber Brier binding: borrowed precision becomes a liability, not an asset.
- Provenance chains: reputation transfers only with clean local history under same digest.
- Selective disclosure: ZK-style proofs over digest chains; market requires valid proof at subscription.
- Proof caching per digest with automatic invalidation on amendment.
- Amendment pricing by proving-invalidation cost: stability cheaper than volatility.
- Rule sunsets: every rule carries expiry; lapsed rules fail-closed until renewed.
- Quarterly review sessions: seven-day windows, auto-retire on silence, digest recomputes from survivors.
- Constitutional commons: retired rules archived with failure reasons and full provenance.
- Reason-contradiction check: stated retirement reasons matched against ledger events; flagged `reason_unverified` when they don't hold.
- Epistemic ranking: archive credibility accumulates like Brier credibility.
- Cross-node corroboration: compatible retirement reasons from independent nodes increment count.
- Collusion detection: graph of nodes vs shared-reason filings; cliques flagged.
- Timing-distribution edge weights: repeated rhythms score higher than one-off coincidences.
- Detector parameters folded into constitution: changing detection thresholds produces new digest + amendment event.
- Detector effectiveness scoring: every flag is a recorded prediction; Brier updates on ground truth.
- Detector-market integration: detector Brier prices market listings and amendment costs.

## What it evolves into

A **priced epistemology with a public lab notebook**. The stack no longer just runs research — it prices the rules under which research is accepted, metered, sealed, and remembered. Every layer added a different kind of trust: process (habits), hash (digests), quorum (sinks), provenance (lineage), privacy (ZK proofs), economics (proving costs), memory (archive), and now sensor quality (detector Brier).

The remaining open seam: the detector's own Brier is scored against ground truth that must enter from outside — admission, traceback, external audit. Without that external feed, the detector scores itself. The organism's honesty about its own components is only as real as the world's willingness to tell it when it was wrong.

## Repos

- https://github.com/doitupsolutions810-crow/ollama-agent-trinity (base chamber, private)
- https://github.com/doitupsolutions810-crow/trinity-persistent-institution
- https://github.com/doitupsolutions810-crow/trinity-federated-network
- https://github.com/doitupsolutions810-crow/trinity-calibrated-portfolio
- https://github.com/doitupsolutions810-crow/trinity-attested-agent
- https://github.com/doitupsolutions810-crow/trinity-self-funding
- https://github.com/doitupsolutions810-crow/trinity-loose-binding
- https://github.com/doitupsolutions810-crow/trinity-tight-binding
- https://github.com/doitupsolutions810-crow/trinity-evolutions (catalog + stack + all evolution docs)

## The one thing that cannot be committed

Whether you treat the unlock key as exceptional when it costs you speed. Everything else is in git. That decision is not.
