# Detector Effectiveness Scoring

The collusion detector's parameters are constitutional. This layer
adds the question the constitution cannot answer on its own: does the
detector work?

## Mechanism

Every detection event — clique flag, timing-signature match, indirect
linkage — is recorded as a **prediction**: "these nodes are
coordinating." Ground truth arrives later through one of three paths:

1. **Admission** — a flagged node publicly acknowledges coordination
2. **Traceback** — a refuted claim's provenance chain leads to a
   flagged clique
3. **External audit** — an outside authority confirms or denies the
   detection

## Scoring

- **True positive:** detection followed by confirmed coordination
- **False positive:** detection with no corroborating ground truth
- **False negative:** confirmed coordination that the detector missed
- **True negative:** no detection, no coordination (sampled, not
  exhaustively scored)

Brier score updates per event. A detector that flags everything
scores poorly on false positives. One that misses real cartels scores
poorly on false negatives. The score is per-node and per-detector-
version, so effectiveness is comparable across constitutional forks.

## Digest Visibility

The detector's current Brier score is included in the constitutional
digest computation. Peers comparing digests see not only the rule
parameters but the measured effectiveness of the sensor enforcing
them. A node with a loose detector and a high score is visible as
such; a node with a strict detector and a low score is equally
visible.

## The Recursion It Cannot Close

Ground truth still enters from outside the ledger — admission,
traceback, external audit. The detector can score itself, but it
cannot generate its own ground truth. That boundary is load-bearing:
every layer of this organism eventually touches it.

## Evolution Path

- Detector Brier per node, per digest version
- Federation surfaces detector effectiveness alongside adoption rates
- Future: detector score feeds back into amendment cost — a node whose
  detector is ineffective pays more to amend, because its stated
  reasons are less trustworthy
