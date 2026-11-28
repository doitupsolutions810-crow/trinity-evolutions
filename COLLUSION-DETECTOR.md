# Collusion Detector — Constitutional Parameters

Folded into the constitutional digest alongside habits and quorum rules.
Any change to these parameters produces a new digest and logs an
amendment event with reason and timestamp.

## Graph Construction

- **Vertices:** nodes in the federation
- **Edges:** shared-reason filings for the same retired rule
- **Edge weight:** increases when inter-filing timing distributions
  match across multiple rule retirements (repeated rhythm scores
  higher than one-off coincidence)

## Detection Rules

1. **Clique flag:** three or more nodes filing near-identical reasons
   for the same rule within a short window triggers a clique flag.
2. **Timing signature:** inter-filing gaps are compared against known
   patterns across multiple retirements. A one-off coincidence scores
   low; a repeated rhythm scores high.
3. **Indirect linkage:** cross-references through a third node that never
   files the same rule but connects two groups are tracked as
   second-order edges.

## Anti-Gaming Analysis

Nodes that learn the detector's timing signature may:

- **Stagger filings** across hours or days to break rhythm while
  keeping coordination intact
- **Split cartels** into loosely linked groups that never file the
  same rule together but cross-reference indirectly

The detector's own parameters being constitutional means a node cannot
quietly loosen detection to hide coordination — any such change is
digest-visible and amendment-logged.

## Open Risk

The detector is itself attackable. Its parameters are now governed,
but the governance of the detector does not guarantee the detector's
effectiveness against adaptive adversaries. This is the recursion the
constitution cannot close on its own: it can audit its own rules, but
it cannot prove its own sensors are sufficient.

## Evolution Path

- Detector parameters versioned in digest
- Amendment-logged sensitivity changes
- Federation peers compare detector digests alongside constitution
  digests
- Future: detector effectiveness itself Brier-scored against known
  coordination events
