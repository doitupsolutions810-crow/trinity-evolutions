# Detector-Market Integration

## The Loop

1. Detector files predictions (clique flags, timing matches, linkages)
2. Ground truth arrives (admission, traceback, external audit)
3. Brier score updates per node, per digest version
4. Score modulates market pricing: effective detectors list at premium,
   ineffective detectors discount or delist
5. Score modulates amendment cost: poor detection records raise the
   proving-invalidation fee on rule changes
6. All modulation is digest-visible and amendment-logged

## Why This Closes Rather Than Opens

The detector was built to watch coordination. Without this layer, it
watched without consequence. A node could run a useless detector and
suffer no cost — the sensor was decorative. Now the sensor's accuracy
is priced into everything the node sells and everything it changes.

The failure mode to watch: nodes optimizing detector score instead of
detector accuracy. If the score is the currency, the incentive is to
file predictions that score well, not predictions that are true. The
counter is that ground truth still enters from outside — admission,
traceback, audit — and no amount of local optimization can manufacture
it. A detector that games its own score without real corroboration
accumulates false positives that external audit eventually exposes.

## What It Evolves Into

A priced epistemology. The cost of being wrong about coordination is
no longer reputational alone — it is economic, immediate, and
digest-comparable. Nodes that see clearly earn; nodes that see
poorly pay. The market does not decide what is true. It prices who
has been right, which is a different and more tractable question.

## Boundary

Ground truth remains external. The integration makes the detector's
accuracy economically visible but does not create the accuracy. That
boundary is load-bearing: remove it and the market prices confidence
instead of calibration, which is the failure mode every prior layer
was built to refuse.
