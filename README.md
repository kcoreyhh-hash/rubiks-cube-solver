# Rubik's Cube solver — make.fun bounty

A solver for the make.fun bounty
[Build the best Rubik's Cube solver](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
($175, 50 paid places, deadline 2026-12-02 20:00 Beijing time).
`main.ts` at the repo root, Node 22, no dependencies, repo well under the
1 MiB limit (~32 KB).

## How it works

Herbert Kociemba's two-phase algorithm, as implemented in the kit's house
baseline (cubejs 1.3.2, MIT — see `NOTICE`). The baseline takes the *first*
solution of at most 22 moves. This solver instead searches for the *shortest*
solution within a fixed node budget, over four views of the same cube:

1. the cube as given,
2. the cube rotated so the F/B axis becomes the U/D axis,
3. the cube rotated so the R/L axis becomes the U/D axis,
4. the inverse cube (solve the inverse, then invert the moves).

The two-phase search's phase-1 subgroup is tied to the U/D axis, so different
axes (and the inverse) explore genuinely different search trees and regularly
find shorter solutions than any single view. The shortest of the four is
written out. Budget: 5,000,000 search nodes per candidate (20M per cube).
The budget is counted in nodes, never in wall-clock time, so two runs write
byte-identical `solution.txt` files.

## Run

```sh
# practice set from the kit (kit not included in this repo)
MAKEFUN_INPUT_DIR=path/to/kit/practice/input \
MAKEFUN_OUTPUT_DIR=out \
node main.ts
```

It reads `/input/<id>/cube.txt` (or `$MAKEFUN_INPUT_DIR`) and writes
`/output/<id>/solution.txt` (or `$MAKEFUN_OUTPUT_DIR`), creating the output
directories itself. One run answers all 10 instances.

## Test

```sh
# run twice and check determinism
MAKEFUN_INPUT_DIR=path/to/kit/practice/input MAKEFUN_OUTPUT_DIR=out1 node main.ts
MAKEFUN_INPUT_DIR=path/to/kit/practice/input MAKEFUN_OUTPUT_DIR=out2 node main.ts
diff -r out1 out2   # must be empty

# verify every solution solves its cube and score it (kit practice pars)
node scripts/verify.mjs path/to/kit/practice/input out1 \
  '{"i001":14,"i002":15,"i003":14,"i004":14,"i005":16,"i006":14,"i007":14,"i008":15,"i009":16,"i010":15}'
```

## Measured results (kit practice set)

| | solution lengths | score (max 1,000,000) |
|---|---|---|
| House baseline, two-phase 1.0.0 (first ≤ 22) | 21, 22, 22, 22, 22, 22, 22, 22, 22, 21 | **564,967** |
| This solver | 16, 19, 18, 20, 17, 20, 20, 19, 20, 20 | **694,033** |

All 10 solutions verified solved with the kit checker. Local timing:
~9 s solving + ~1.4 s table building for the whole 10-cube practice set
(Node 24, shared 1.5-CPU VM) — far inside the 60 s limit, with headroom for
a slower grading CPU. Also tested on 10 freshly generated random 16–18-move
scrambles: all solved, lengths 19, 19, 20, 20, 20, 19, 19, 18, 17, 16,
score 727,640 — the practice-set result is not an overfit to the practice set.

Honest note: the public leaderboard top is around 843,270 — near-optimal
~17-move solutions on average. This solver beats the house baseline by
129,066 points (+23%) and is therefore prize-eligible, but it is a two-phase
solver, not an optimal solver; it is not expected to take 1st place.

## Files

- `main.ts` — the entry point (plain JavaScript in a `.ts` file, runs under Node 22 as-is)
- `cube.mjs`, `twophase.mjs` — the kit baseline's cube model and two-phase search, verbatim (MIT)
- `scripts/verify.mjs` — local verification / scoring against the kit checker contract
- `LICENSE` (MIT), `NOTICE` — upstream attribution for the cubejs-derived code
