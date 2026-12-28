---
title: "Conventions the indicator pages share"
description: "What holds for every Wickra indicator: update and batch signatures per binding, warmup values, errors, reset, NaN handling, candlestick signs and sources."
---

# Conventions the indicator pages share

Each page of the [indicator catalogue](Indicators-Overview) describes one
indicator: its formula, its parameters, its edge cases and numbers it really
returns. What is the same for all of them stands here once, and the pages link to
it.

## Update and batch signatures {#signatures}

An indicator takes one input per `update` and a whole series per `batch`. How an
input is written depends on what the indicator reads:

| Input | Python `update` | Python `batch` | Node.js and WASM |
|---|---|---|---|
| one price or return | `update(value)` | `batch(values)` | `update(value)`, `batch(values)` |
| candle | `update(candle)` — a tuple `(open, high, low, close, volume, timestamp)` or a mapping with those keys | one array per column the indicator reads, e.g. `batch(high, low, close)` | the same columns, as numbers or arrays |
| a pair of series | `update(a, b)` | `batch(a, b)`, equal lengths | `update(a, b)`, `batch(a, b)` |
| trade | `update(price, size, is_buy)` | three arrays | `update(price, size, isBuy)` |
| trade and mid-price | `update(price, size, is_buy, mid)` | four arrays | `update(price, size, isBuy, mid)` |
| order book | `update(bid_px, bid_sz, ask_px, ask_sz)` | a list of snapshots | four arrays per snapshot |
| cross-section of a universe | `update(change, volume, new_high, new_low)`, one entry per symbol | a list of such ticks | the same four arrays per tick |
| derivatives tick | only the fields the indicator reads, e.g. `update(funding_rate)` | one array per field | the same fields |

C, C++, C#, Go, Java and R pass a candle as its six fields; their
[quickstarts](Quickstart-C) show a candle call each.

The columns a page names are the ones its indicator reads. The rest of the candle
does not influence it.

### Cross-sections {#cross-section}

A market-breadth indicator reads the whole universe at one moment: a `CrossSection`, a list
of `Member`s with a signed `change`, a `volume` and the flags `new_high` and `new_low`. The
bindings pass it as four arrays of equal length, one entry per symbol; `batch` takes one such
group per tick, and the universe may change its size between ticks. In WASM the flags are
numbers (non-zero is true). A tick costs time in proportion to the
number of symbols. `CrossSection::new` rejects an empty universe, a `change` that is not
finite and a negative volume.

### Derivatives ticks {#derivatives-tick}

A `DerivativesTick` is one reading of a perpetual or futures market: funding rate, mark,
index and futures price, open interest, long and short size, taker buy and sell volume, long
and short liquidations, and a timestamp. In Rust the whole tick goes in, and
`DerivativesTick::new` checks it: the funding rate must be finite, the three prices positive,
the sizes and volumes not negative. The bindings ask only for the fields the indicator reads,
in the order its page gives.

### Trades and order books {#trades-and-books}

A `Trade` is a price, a size and the aggressor's side; a `TradeQuote` adds the mid-price that
stood when it was executed. The bindings pass the fields as separate values, `batch` as
arrays of equal length. An `OrderBook` is a snapshot with both sides sorted from the best
price outward: bids falling, asks rising. It is passed as four arrays, and `batch` takes a
list of snapshots. `OrderBook::new` rejects a crossed or unsorted book.

## What comes back {#outputs}

| | `update` during warmup | `batch` during warmup | one output | several outputs |
|---|---|---|---|---|
| Rust | `None` | `None` (`batch`), `NaN` (`batch_nan`) | `f64` | a struct |
| Python | `None` | `NaN` | `float`, batch an `array.array('d')` | a tuple, batch a `Matrix` with one column per output |
| Node.js | `null` | `NaN` | `number`, batch an `Array<number>` | an object, batch a flat array, one row after the other |
| WASM | `undefined` | `NaN` | `number`, batch a `Float64Array` | an object, batch a flat `Float64Array` |
| C, C++, C#, Go, Java | `NaN` | `NaN` | a double | a struct or record |
| R | `NaN`, `NA` in each field of a multi-output one | `NaN` | a numeric | a named vector, batch a matrix with named columns |

### Bands with three lines {#bands}

Most [bands and channels](/Indicators-Overview#bands-channels) name their lines from top to
bottom: `upper`, `middle`, `lower`. Python streams a tuple in that order and batches a
`Matrix` with one column per line. Node.js and WASM stream `{ upper, middle, lower }` and
batch a flat array, row after row: `[u0, m0, l0, u1, m1, l1, …]`.

## Streaming equals batch {#streaming-equals-batch}

`batch` over a series returns bit for bit what `update` returns value by value. The
test is called `batch_equals_streaming` and stands in nearly every indicator's
source file; `crates/wickra-core/tests/batch_contract.rs` checks the contract once
more for every scalar indicator on hostile input. [Streaming vs Batch](Streaming-vs-Batch) explains the opt-in
`batch_fast`, which gives it up for speed.

The [alternative bar builders](/Indicators-Overview#alt-chart-bars) are the
exception in shape, not in value: one candle can complete no bar, one or several, so
`update` returns a list and `batch` returns all completed bars in order, which is what
calling `update` candle by candle and joining the lists gives
(`batch_concatenates_completed_bars`). They implement `BarBuilder`, not `Indicator`: they
have no warmup and cannot be a link of a [chain](Indicator-Chaining).

## Warmup and readiness {#warmup}

`warmup_period()` is the number of inputs after which the first value can appear, and
`is_ready()` turns true with it. The [warmup table](Warmup-Periods) lists the formula
for every indicator. Tests named `first_emission_at_warmup_period` or
`accessors_and_metadata` pin the number.

## Reset {#reset}

`reset()` brings an indicator back to the state it was constructed in: windows, caches,
running sums and the last value are gone, the parameters stay. The next value comes
after a full warmup. The tests are called `reset_clears_state`.

## Invalid input {#invalid-input}

A candle is checked before any indicator sees it: `Candle::new` rejects a price or
volume that is not finite, a negative volume, a high below the low, and an open or close
outside the bar. Order books, trades, derivatives ticks and cross-sections have
constructors of their own that do the same. No candle indicator needs a guard of its own
for them.

A plain `f64` has no constructor, so `update` checks it. `NaN` or an infinity is skipped:
the call returns `None` (or what the [table above](#outputs) shows for your language), never
the last value a second time, and the indicator stays exactly as it was. The next good input
continues the series as if the bad one had not been there. In a `batch` its row is `NaN`.
The tests are called `ignores_non_finite_input`.

## Constructor errors {#errors}

| Error | Raised for |
|---|---|
| `Error::PeriodZero` | a window length of `0` |
| `Error::InvalidPeriod` | a window that breaks another rule, such as a fast period not below the slow one; a bar builder's size that is not finite and positive |
| `Error::NonPositiveMultiplier` | a multiplier that is zero, negative or not finite |
| `Error::InvalidParameter` | another real-valued parameter outside its range |

Python raises a `ValueError`, Node.js and WASM throw.

## Defaults {#defaults}

Rust constructors take every parameter. Python gives many of them a default, visible in
the signature and in the parameter table of the page; Node.js and WASM constructors
take each one explicitly.

## Candlestick signs {#candlestick-signs}

A pattern detector returns one number per bar, so its column drops straight into a
feature matrix:

- `+1.0` — the pattern, bullish;
- `-1.0` — the pattern, bearish;
- `0.0` — no pattern on this bar.

A pattern that exists in one direction only uses `+1.0` or `-1.0` and never the other. A
neutral one (an indecision candle) reports `+1.0` for "detected". A detector that needs
earlier bars answers `None` until it has them: `0.0` always means "looked, and there is no
pattern", never "could not look yet".

Sizes are judged on the pattern's own bars: a body is long or short against the range of
the same candle. TA-Lib judges them against averages over the previous 5 or 10 bars, its
"candle settings", so the two can disagree on a borderline bar.

## Chart and harmonic patterns {#swing-patterns}

The [chart](/Indicators-Overview#chart-patterns) and
[harmonic](/Indicators-Overview#harmonic-patterns) detectors and most
[Fibonacci tools](/Indicators-Overview#fibonacci) share one swing detector,
`pattern_swing.rs`. A swing is confirmed once price has turned by 5 % of its extreme,
and two levels count as equal within 3 %. Both numbers are constants, not parameters. A
pattern waits for its count of confirmed swings, and a swing needs at least one bar to
turn: four swings cannot be confirmed before the fifth bar, five not before the sixth.

## Stops that flip sides {#flipping-stops}

Six [trailing stops](/Indicators-Overview#trailing-stops) follow a position that is always
in the market and return two numbers per bar: `value`, the stop price, and `direction`, the
side it protects. `+1.0` is a long position with the stop below price, `-1.0` a short one
with the stop above. When the sign changes, the old side has been stopped out and the other
one begins. Python gives a tuple and an `(n, 2)` matrix, Node.js and WASM a
`{ value, direction }` object and a flat array with two numbers per bar. The six are
[AtrRatchet](/Indicators/Indicator-AtrRatchet),
[ElderSafeZone](/Indicators/Indicator-ElderSafeZone),
[KaseDevStop](/Indicators/Indicator-KaseDevStop),
[ModifiedMaStop](/Indicators/Indicator-ModifiedMaStop),
[Nrtr](/Indicators/Indicator-Nrtr) and [SuperTrend](/Indicators/Indicator-SuperTrend).

## The Hilbert family next to TA-Lib {#hilbert-parity}

Six indicators run on Ehlers' Hilbert transform and have a counterpart in TA-Lib:
[HilbertDominantCycle](/Indicators/Indicator-HilbertDominantCycle),
[HtDcPhase](/Indicators/Indicator-HtDcPhase), [HtPhasor](/Indicators/Indicator-HtPhasor),
[SineWave](/Indicators/Indicator-SineWave), [Mama](/Indicators/Indicator-Mama) and
[Fama](/Indicators/Indicator-Fama). The two libraries start differently: TA-Lib fills its
Hilbert state with zeros after a WMA burn-in, Wickra waits until its own buffers hold real
values. The recursion is the same, so the difference dies out. The pages name the bar of the
3000-bar reference series from which both agree to `1e-9`.

## Source files {#source-files}

Every indicator is one file in
[`crates/wickra-core/src/indicators/`](https://github.com/wickra-lib/wickra/tree/main/crates/wickra-core/src/indicators),
named after it in snake case: `Rsi` is `rsi.rs`, `LinRegSlope` is `linreg_slope.rs`. The
unit tests a page names stand at the end of that file. Class names in the bindings follow
[three patterns](/Indicators-Overview#naming-across-bindings).

## Books the pages cite {#books}

- **Nison** — Steve Nison, *Japanese Candlestick Charting Techniques*, 1991.
- **Ehlers 2001** — John F. Ehlers, *Rocket Science for Traders*, 2001.
- **Ehlers 2013** — John F. Ehlers, *Cycle Analytics for Traders*, Wiley, 2013.
- **Fischer** — Robert Fischer, *Fibonacci Applications and Strategies for Traders*, 1993.
- **DeMark** — Tom DeMark, *The New Science of Technical Analysis*, 1994.
- **Perl** — Jason Perl, *DeMark Indicators*, Bloomberg Press, 2008.
- **López de Prado** — Marcos López de Prado, *Advances in Financial Machine Learning*, 2018.
