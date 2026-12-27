---
title: "R quickstart — install the Wickra R package"
description: "Wickra for R: a .Call package over the Wickra C ABI. Build the C library with cargo, R CMD INSTALL bindings/r (Rtools on Windows), then stream an RSI."
---

# Quickstart: R

> **Tested like the other nine.** testthat's `test-golden-all.R` replays the Rust fixtures through this package in CI, `update` and `batch` both ([tolerances, four of them R's own](FAQ#do-all-the-language-bindings-compute-the-same-values)).

A five-minute tour of the Wickra R binding — a `.Call` shim on the C ABI hub.
Its handles are freed by a registered finalizer, so nothing is released by
hand; the page walks through a streaming RSI, a vectorised SMA batch and a
MACD returned as an n x 3 matrix.

## Install

The package is on r-universe:

```r
install.packages("wickra", repos = "https://wickra-lib.r-universe.dev")
```

Where R takes a binary package, as on Windows, nothing is compiled. From source
the package builds a thin `.Call` glue layer, which needs a C toolchain (Rtools
on Windows); its `configure` script downloads the release's C ABI library and
bundles it into the installed package.

To build against a C ABI of your own, from a checkout of the workspace:

```bash
cargo build -p wickra-c --release
WICKRA_INCLUDE_DIR="$PWD/bindings/c/include" \
WICKRA_LIB_DIR="$PWD/target/release" \
R CMD INSTALL bindings/r
```

## The object shape

Every indicator is a constructor returning a `wickra_indicator` object over an
opaque native handle, with the same operations as the C ABI underneath:

```r
library(wickra)

sma <- Sma(14)             # stops with an error on invalid params
w <- warmup_period(sma)    # updates until ready: 14
v <- update(sma, 42)       # NaN while warming up
ready <- is_ready(sma)     # FALSE until warmed up
reset(sma)                 # back to a fresh state
# the native handle is freed automatically when `sma` is garbage-collected
```

The alt-chart bar builders (`RenkoBars()`, `KagiBars()`, …) have no
`warmup_period()` / `is_ready()` — a candle can complete 0..n bars, so they have
no warmup.

`update()` never revisits the history behind the tick. Handles are released by
a registered finalizer, so
there is nothing to free by hand.

## Streaming and batch side by side

```r
library(wickra)

# 1. Streaming: feed Wilder's textbook example into RSI(14).
rsi <- Rsi(14)
prices <- c(
  44.34, 44.09, 44.15, 43.61, 44.33, 44.83, 45.10, 45.42,
  45.84, 46.08, 45.89, 46.03, 45.61, 46.28, 46.28, 46.00
)
for (i in seq_along(prices)) {
  r <- update(rsi, prices[i])
  if (!is.na(r)) {           # NaN before bar 15; is.na() is TRUE for NaN too
    cat(sprintf("tick %2d  rsi=%.4f\n", i, r))
  }
}

# 2. Batch: one SMA(3) call over five prices writes NaN at warmup.
batch(Sma(3), c(1, 2, 3, 4, 5))
# -> NaN NaN 2 3 4
```

The first RSI value lands on tick 15. Batch output is bit-for-bit identical to
feeding the same inputs through `update()` one at a time.

## The opt-in fast batch

`batch_fast()` takes the same arguments as `batch()` and returns the same shape:

```r
fast <- batch_fast(Ema(20), prices)
macd <- batch_fast(MacdIndicator(12, 26, 9), prices)  # n x 3 matrix
```

In R, `batch_fast(Ema(20), prices)` is as long as `batch()` and within a few ulps of it ([which indicators have a kernel](Streaming-vs-Batch#the-opt-in-fast-batch)).

## Multi-output indicators

Indicators with several outputs (MACD, Bollinger, ADX, …) return a named numeric
vector — `NA` while warming up, real values once one is ready:

```r
macd <- MacdIndicator(12, 26, 9)
for (price in feed) {
  m <- update(macd, price)
  if (!is.na(m[["macd"]])) {
    cat(sprintf("macd=%.4f signal=%.4f hist=%.4f\n",
                m[["macd"]], m[["signal"]], m[["histogram"]]))
  }
}
```

An indicator over candles is updated with six numbers after the object itself:
`update(atr, open, high, low, close, volume, timestamp)`. Bar
builders return a matrix of completed bars; profile indicators return a list.

## A deeper example

[`examples/r/backtest.R`](https://github.com/wickra-lib/wickra/blob/main/examples/r/backtest.R)
runs a basket of indicators over an OHLCV series; the `examples/r/` directory
also has a multi-indicator streaming demo, multi-timeframe resampling, an
`mclapply` fan-out, three strategy examples, and Binance fetch/live examples.
Build and install once, then run any of them:

```bash
cargo build -p wickra-c --release
WICKRA_INCLUDE_DIR="$PWD/bindings/c/include" WICKRA_LIB_DIR="$PWD/target/release" \
  R CMD INSTALL bindings/r
cd examples/r && Rscript streaming.R
```

## See also

- [Quickstart: C](Quickstart-C) — the C ABI hub the R binding links against.
- [Streaming vs Batch](Streaming-vs-Batch) — for vectors you will nearly always want `batch`.
- [Indicators overview](Indicators-Overview) — parameters and outputs of each constructor.
- Source: [`bindings/r`](https://github.com/wickra-lib/wickra/tree/main/bindings/r)
