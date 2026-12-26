---
title: "Wickra vs TA-Lib — streaming, speed and install"
description: "Wickra vs TA-Lib: the same indicator conventions, streaming from the first price, measured batch and per-tick speed, languages and install compared."
---

# Wickra vs TA-Lib

TA-Lib has been the reference technical-analysis library for two decades, and
most indicator code in the wild calls it. Wickra keeps TA-Lib's conventions
where they matter — the same seeding, the same smoothing, the same warmup
positions — and starts from the other end: an indicator is a state machine that
advances one price at a time, and a batch is that same step run over an array.
This page compares the two on what decides a switch. To port code, the
[TA-Lib migration guide](TA-Lib-Migration) maps every function.

What is said about TA-Lib here was read from its Python package `ta-lib` 0.8.4
in December 2026.

## At a glance

| | TA-Lib | Wickra |
|---|---|---|
| Main API | function over an array: `talib.RSI(close, 14)` | object with state: `RSI(14)`, then `.update(price)` or `.batch(close)` |
| Live data | the Function API walks the array again on every call; the Streaming API keeps a handle, `stream.RSI(history, 14)`, and takes one bar at a time | one `update` per tick on the same object that ran the backtest |
| Starting a stream | the handle opens over enough history, else `InsufficientHistory` | from nothing: `update` returns `None` until the warmup is over |
| Install (Python) | `pip install TA-Lib`, wheels with the C library inside; needs NumPy | `pip install wickra`, wheels; NumPy optional |
| Languages | C/C++, Java, C#, Rust, TypeScript; Python through the wrapper | Rust, Python, Node.js, WebAssembly, C, C++, C#, Go, Java, R — one core |
| Same values in every language | see the TA-Lib project | every indicator replayed through all ten languages against the Rust core's golden fixtures in CI |
| Catalogue | 200+ functions, candlestick patterns included | the classics plus market breadth, microstructure, derivatives, cycle filters, risk metrics — see the [indicator catalogue](Indicators-Overview) |
| License | BSD | MIT or Apache-2.0 |

## The same conventions

Wickra follows TA-Lib wherever TA-Lib defines the textbook behaviour, so a
ported strategy produces the numbers it produced before:

- [EMA](/Indicators/Indicator-Ema) seeds from the simple average of the first
  `period` inputs and then smooths with `α = 2 / (period + 1)` — the TA-Lib
  convention.
- [RSI](/Indicators/Indicator-Rsi) and [ATR](/Indicators/Indicator-Atr) use
  Wilder's smoothing.
- The warmup positions of a batch are `NaN`, as in TA-Lib's output arrays, and
  every indicator states its exact warmup on its page and in
  [Warmup periods](Warmup-Periods).
- The Python names follow TA-Lib's where TA-Lib has one (`wickra.SMA`,
  `wickra.RSI`, `wickra.MACD`); multi-output indicators such as
  `BollingerBands` return one column per output.

A test in the Rust core replays TA-Lib's own output, committed as CSV files, and
compares every value with Wickra's; the
[migration guide](TA-Lib-Migration#verified-against-ta-lib) lists the functions
and the tolerance.

## The difference: streaming

A live trading system sees one new price at a time. TA-Lib's Function API, the
one most scripts call, has no memory: `talib.RSI(close, 14)` walks the entire
`close` array again, so the work per tick grows with the history kept. Its
Streaming API avoids that with a second kind of object, opened over the history
and then advanced bar by bar. Wickra has only the one object, and `update` is
what it is made of:

```python
import wickra

rsi = wickra.RSI(14)
for price in live_feed:            # one price per tick
    value = rsi.update(price)      # None during warmup, then a float
```

After a 5 000-bar history, re-running `talib.RSI` on every tick costs about
**265 µs**; Wickra's `update` costs about **0.068 µs** through the Python
binding, and the gap grows with the history. That is the Function API; TA-Lib's
Streaming API has not been measured against Wickra yet. The other libraries —
tulipy, pandas-ta, finta and the incremental `talipp` — are on the
[benchmark page](https://wickra.org/benchmarks).

The same object serves the backtest: `RSI(14).batch(close)` returns the full
series, and it is bit for bit what feeding `close` through `update` returns.
A strategy tested on history therefore makes the same decisions live.

## Batch speed

For a whole array in one call, the two libraries are close; Wickra adds an
opt-in `batch_fast` that runs SIMD kernels and agrees with `batch` to within a
few units in the last place. Python, 20 000 bars, µs per call (lower is
faster), measured in one Python 3.12 run:

| Indicator | TA-Lib | Wickra `batch` | Wickra `batch_fast` |
|---|---|---|---|
| SMA(20) | 15.5 | 20.5 | 9.0 |
| EMA(20) | 30.3 | 32.0 | 9.7 |
| RSI(14) | 74.7 | 38.3 | 22.9 |
| MACD(12, 26, 9) | 102.1 | 40.1 | 27.9 |
| Bollinger(20, 2.0) | 71.5 | 75.0 | 33.1 |
| ATR(14) | 84.4 | 41.1 | 28.1 |

The exact batch is faster on RSI, MACD and ATR and within a few microseconds on
the rest; the fast batch leads every row. The numbers, the machine and the
commands to reproduce them are on the [benchmark page](https://wickra.org/benchmarks).

## Porting a script

The change is mechanical: construct the indicator once, then call `batch` where
the script called the TA-Lib function.

```python
import talib
macd, signal, hist = talib.MACD(close, 12, 26, 9)
```

```python
import wickra
out = wickra.MACD(12, 26, 9).batch(close)   # Matrix, shape (n, 3): macd, signal, histogram
macd, signal, hist = (list(col) for col in zip(*out.tolist()))
```

The [migration guide](TA-Lib-Migration) has the full function table and the
argument-order differences (for example `STOCH` and `STOCHRSI`, whose period
arguments are grouped differently).

## When TA-Lib is enough

If TA-Lib is already installed and your code computes indicators once over a
finished array, the batch numbers above say the speed difference is small, and
its Streaming API covers a live feed in Python. Wickra matters when a feed has to
start without a history, when backtest and live should be one object, when
several languages have to agree on every value, or when the indicator you need is
not in TA-Lib's catalogue.

## See also

- [TA-Lib migration](TA-Lib-Migration) — `talib.X(...)` to Wickra, function by function.
- [Streaming vs Batch](Streaming-vs-Batch) — what the batch/streaming guarantee means.
- [Quickstart: Python](Quickstart-Python) — install and a first indicator.
- [Indicators overview](Indicators-Overview) — every indicator by family.
- [Benchmarks](https://wickra.org/benchmarks) — the full measurements.
