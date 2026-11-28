# LIMIT.md

Every layer before this one closed a seam. This document names the seams that do not close.

## What gates can fix

- Impulse spending → dry-run habit, locked, 403 without fresh dry-run
- Unattested promotion → quorum, two-of-three sink verification, rollback on failure
- Silent constitution drift → digest-covered rules, amendment-logged changes
- Collusion in retirement reasons → timing-graph detector, Brier-scored effectiveness
- Borrowed reputation → per-subscriber Brier binding, provenance chains
- Proof cost → digest-keyed caching, amendment fees, proof tiers
- Ossification → sunset clauses, quarterly review windows, auto-retirement

## What gates cannot fix

### 1. The question

A perfectly gated organism can still ask the wrong thing. Curriculum bias, topic selection, and the choice of what counts as an "actual" are all upstream of every gate. No quorum rule, no habit lock, no detector catches a system that is efficiently wrong about what matters. The limit is not process — it is orientation. Someone has to stand outside the loop and ask whether the loop is pointed at anything real.

### 2. The key

HABITS_UNLOCK lives in an environment variable. The real key ceremony — HSM, multi-party, offline — has not happened. Until it does, the lock is a convention the operator can break with one shell command. The constitution governs the organism; it does not govern the operator. That asymmetry is not a bug to patch. It is the honest boundary: the system refuses, the human decides whether refusal is worth keeping.

### 3. Ground truth

Brier scores, adoption counts, corroboration tallies — all of these are internal signals. They measure the system's relationship to its own ledger, not to the world. An actual has to enter from outside: an experiment, a market outcome, a refutation that arrives unbidden. Without that inflow, the organism becomes a very disciplined closed loop — correctly refusing impulse, precisely scoring its own coherence, and still blind.

## The table

| Layer | Closed | Cannot close |
|-------|--------|--------------|
| Chamber | Three-agent loop | Whether the question was worth asking |
| Habits | Impulse spending | The decision to suspend them |
| Quorum | Sink disagreement | Whether any sink touches reality |
| Constitution | Silent drift | The operator holding the unlock |
| Detector | Hidden coordination | Coordination that leaves no trace |
| Market | Borrowed precision | The value of what precision buys |
| Archive | Forgotten failures | Whether the failure was real |
| This document | The naming of limits | The limits themselves |

## What remains

Three moves, none of them code:

1. **Feed one real actual per week.** Not a simulated Brier target — an outcome that arrived from outside the ledger. Watch whether the gates still feel like spine or start to feel like friction when the actual contradicts a sealed claim.

2. **Run the key ceremony.** Move HABITS_UNLOCK out of the process. Make unlock a signed, time-bounded, externally held capability. Then the constitution governs even the operator.

3. **Let a second author implement the protocol.** Clone the repo, build the stack, find the seams this document missed. A system that only ever evolves inside one mind inherits that mind's blind spots as architecture.

The organism learned to refuse. The remaining work is making sure it is refusing the right things — and that someone is still around to ask.