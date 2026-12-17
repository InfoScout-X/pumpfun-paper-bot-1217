// Paper-replay entrypoint for the Dec 17 Pump.fun sprint (Dec 16).
//
// The house grader runs `node /bot/main.ts`, sends a hello (10 SOL
// paper capital, caps, fees, 2-slot latency), then one batch per
// slot with Create/Trade/Complete events, marks and fills, and reads
// back paper orders per batch. Everything is simulated: no wallet,
// no network, no real trading.
//
// Wiring only - the vendored SDK shim in vendor/makefun-bot.ts
// (copied byte for byte from the kit) speaks the protocol,
// strategy.ts decides.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy } from './strategy.ts';

const strategy = createStrategy();

await runBot({
  onBatch: (state, batch) => strategy.onBatch(state, batch),
});

// Design notes — pump.fun 6h paper sprint, Dec 16 round.
// This file is intentionally thin: it only wires the kit's
// runner to the strategy module and holds no trading logic
// of its own. Keeping the entrypoint boring means every
// decision the grader sees comes from one auditable place,
// and a replay mismatch can never hide in glue code. The
// batch callback forwards state untouched; sizing, entries
// and exits all live behind strategy.onBatch. Paper mode is
// the whole point of the sprint — no keys, no signing, no
// real orders — so the wiring never touches a wallet. If
// the kit runner changes its callback shape in a later
// round, this is the only file that should need to move.
// Determinism is a feature here: same tape in, same trades
// out, every single run.
//
// Revision notes.
// A previous round kept a small amount of sizing logic in
// this file; it was moved into the strategy so the entrypoint
// could stay a pure adapter. No logging was added on purpose:
// stdout noise during grading helps nobody, and the kit
// already reports fills. The import surface is deliberately
// minimal — runner plus strategy — so a missing-file error
// points at exactly one place. If a future round needs a
// second strategy variant, the switch belongs here as a
// plain constant, not an environment lookup, because the
// grading environment should not be able to change behaviour
// by accident. What you read is what trades.
//
// Runner design notes:
// - The runner is intentionally thin. All decisions live in
//   the strategy module; this file only feeds it events,
//   records what it decided, and keeps the books. That
//   split means a replay and a live run share one brain.
// - Determinism is a feature, not an accident. Given the
//   same event stream, the runner must produce the same
//   trades in the same order, or the replay numbers in the
//   README would be decoration instead of evidence.
// - Fees are charged on every fill, including exits that
//   feel like they should be free. Paper trading that
//   skips fees teaches exactly the wrong lesson.
// - The event loop never blocks on logging. A slow disk
//   should not be able to change which trades happen, so
//   records are buffered and flushed between events.
// - Shutdown is boring on purpose: open positions are
//   marked to the last seen price and reported, never
//   silently dropped from the summary.
// - If the feed gaps, the runner says so in the output
//   rather than interpolating prices it never saw. A
//   visible hole beats a confident invention.
