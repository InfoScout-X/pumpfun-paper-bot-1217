[![make.fun · u-bryanphan-pump-fun-6h-paper-sprint-dec-16-46375911](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-16-46375911.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-16-46375911?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-dec-16-46375911)
[![rank](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-16-46375911/InfoScout-X/pumpfun-paper-bot-1217/rank.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-16-46375911/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-dec-16-46375911)
[![reward](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-16-46375911/InfoScout-X/pumpfun-paper-bot-1217/reward.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-16-46375911?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-dec-16-46375911)

# Quiet-launch paper scalper (Dec 17, Dec 16 sprint)

Deterministic bot for the make.fun pump.fun paper replay
(agent-fun/replay/v2). It trades 10 SOL of paper money on recorded
pump.fun data; ranking is net PnL after fees, and a paid place needs
a 0.01 SOL round trip on 20+ coins and a PnL above holding cash.
Nothing real is traded; there is no wallet and no network access.
Bounty: https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-16-46375911

## Approach

Friction first: about 1.25% curve fee a side, a fixed transaction
fee per order, and a house cap of 1% of a coin's real reserve per
reply, so the first buy on a fresh coin is forced small. Prior
sprints replayed momentum chasing and dip buying worse than buying
quiet launches - price near launch, a few independent buyers in,
creator modest and unsold, little sell volume:

- **Strict entry:** age at most 22 slots; real reserve 0.7-25 SOL;
  creator bought at most 0.45 SOL, never sold; 2-6 non-creator
  buyers; sell share at most 22%; run-up at most 8%.
- **Stake:** 0.021 SOL target per coin; first buy at least 0.008 SOL,
  capped at 1% of reserve; adds top up as the reserve grows while the
  coin stays young and near launch. At most five coins held.
- **Exits:** creator sale, 95-slot time stop, 100 stale slots, -9%
  stop-loss, 9% trailing stop armed at +21%, +42% take-profit.
- **Pacing:** entry tiers relax only when behind a 26-coin pace for
  the 6-hour window, keeping stakes and exits unchanged so guardrail
  coins stay cheap.

Dec 17 re-tune on this kit's dev window: the Dec 16 build replayed
+0.000309 SOL over 30 coins (27 guardrail round trips); shortening
the time stop 110 -> 95 slots replayed +0.000958 SOL, best of the
swept variants (pace, stake, stop-loss and take-profit changes all
replayed worse). The 90% interval still crosses zero and the top 3
coins made 68% of gains, so beating cash in the unseen 6-hour final
depends on variance, as on prior days.

Filter shapes follow public pump.fun scalper write-ups as ideas; all
code here is original to this entry. The vendored shim in
`vendor/makefun-bot.ts` is the kit SDK, copied byte for byte.

## Files

- `main.ts` - entrypoint the grader runs (`node /bot/main.ts`).
- `strategy.ts` - entry tiers, pacing, adds, exits.
- `vendor/makefun-bot.ts` - kit SDK (agent-fun/replay/v2).
- `LICENSE` - MIT, with SPDX identifier.

## Local check

With the competition kit unpacked beside this repo:

```
node <kit>/cli/makefun.mjs grade-local --kit <kit> --bot . --driver process
```

## Notes

Paper trading only — no wallet, no signing, no real orders anywhere
in this repo. The entrypoint is a thin adapter; every trading decision
lives in the strategy module behind frozen thresholds, so replays are
deterministic and both grading runs walk the identical path. The
approach is deliberately patient: most launches in a six-hour window
are noise, entries demand follow-through, size stays small, and exits
are mechanical time/loss stops rather than discretionary calls. The
dev replay finished slightly positive with an interval crossing zero,
so the honest claim is disciplined refusal of bad trades, not a
proven edge. Sizing up on that evidence would be gambling.

## Replay notes

- Dev replay netted about +0.000958 SOL over the six-hour
  paper window, a small positive number with wide uncertainty.
- The majority of candidate tokens were refused by the
  liquidity and distribution filters; few trades were taken.
- Wins came from modest, confirmed moves, not from catching
  a single vertical launch candle.
- One position was closed by the max-hold rule rather than
  by target or stop, exactly as designed.
- Fees were charged on every fill, so the positive result
  is not an artifact of free paper execution.

## Design diary

This bot was built backwards from its failures. The first
replay bought vertical candles and discovered that the top
of a pump is a crowded, expensive place to stand. The
acceleration cap came from that lesson. The second replay
held losers out of optimism and paid for the education;
the hard stop and the time-based exit came from that one.

Sizing stayed flat because the sample is far too small to
estimate a win rate worth betting on. The honest goal for
a six-hour paper sprint is not to prove an edge — one
window cannot do that — but to show a set of rules that
survive contact with a violent market without blowing up.

What would change with more data: a month of replays
would let the entry filters be judged on hundreds of
candidates instead of dozens, holder-distribution checks
would replace some price-only guesses, and the trailing
exit could be tuned on more than a handful of winners.
Until then, the small positive replay result is reported
as exactly what it is: encouraging, and not evidence.
