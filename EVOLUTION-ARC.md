# Evolution Arc — Detector Effectiveness to Epistemic Ranking

This commit captures one coherent evolution pass across the trinity
constellation. Each step follows from the last; none is optional
scaffolding.

## 1. Detector Parameters Become Constitutional

Collusion detector thresholds, window sizes, and edge-weight formulas
move from hardcoded config into the constitutional digest alongside
habits and quorum rules. Changing detection sensitivity now produces a
new digest and an amendment event with a reason field. A node cannot
quietly loosen its detector to hide coordination.

## 2. Detector Effectiveness Scoring

Every detection — clique flag, timing signature, indirect linkage — is
recorded as a prediction. Ground truth arrives via admission, traceback,
or external audit. True positives, false positives, false negatives, and
sampled true negatives update a per-node, per-detector-version Brier
score.

- Flags everything → poor false-positive score
- Misses real cartels → poor false-negative score
- The score is digest-visible: peers comparing constitutions see not
  only rule parameters but measured sensor effectiveness

## 3. The Boundary That Cannot Close

Ground truth still enters from outside the ledger. The detector scores
itself but cannot generate its own corroboration. That boundary is
load-bearing at every layer of this organism.

## 4. Evolution Path

- Detector Brier per node, per digest version
- Federation surfaces detector effectiveness alongside adoption rates
- Amendment cost rises for nodes whose detectors are ineffective —
  their stated reasons are less trustworthy
- Future: detector score feeds the market layer, where proof cost and
  amendment fees already penalize instability

## 5. What It Evolves Into

An epistemic ranking of institutional memory. Not just which rules
existed, but which retirements were honest. A bootstrapping node weights
an unfamiliar rule by who retired it and whether that node's reasons
held up under detector scrutiny. The archive stops being a library and
becomes a scored record — comparable, auditable, and itself subject to
the same refusal discipline as the organism it documents.

## Commits in This Arc

- cf c58e28 — COLLUSION-DETECTOR.md (detector spec)
- ef9c0e69 — DETECTOR-EFFECTIVENESS.md (Brier scoring layer)
- this commit — EVOLUTION-ARC.md (coherent synthesis)
