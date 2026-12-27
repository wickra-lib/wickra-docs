---
title: "Go quickstart — go get the Wickra cgo module"
description: "Wickra for Go: go get github.com/wickra-lib/wickra-go/v2, a cgo module that bundles the C ABI library per platform, so no manual library build or staging."
---

# Quickstart: Go

> **Pinned to the Rust core.** `golden_all_test.go` runs every one of the 515 indicators under `go test` and compares each output with the Rust core's golden fixture, `Update` and `Batch` alike ([how closely](FAQ#do-all-the-language-bindings-compute-the-same-values)).

A five-minute tour of the Wickra Go binding — a cgo shim on the C ABI hub.
Constructors such as `wickra.NewSma(14)` return the indicator and an `error`,
and `defer sma.Close()` frees its native handle; the examples feed an RSI tick
by tick, batch an SMA over a slice and unpack a MACD.

## Install

```bash
go get github.com/wickra-lib/wickra-go/v2
```

The binding uses cgo, so a C compiler is required. The prebuilt Wickra C ABI
libraries are committed in the module per platform under `lib/<goos>_<goarch>/`,
so `go get` builds with no manual library build or staging. On Linux and macOS
the library path is baked in via rpath; on Windows the bundled `wickra.dll` must
be discoverable at run time (next to the executable or on `PATH`).

## The type shape

Every indicator is a type over an opaque native handle, with the same operations
as the C ABI underneath:

```go
import wickra "github.com/wickra-lib/wickra-go/v2"

sma, err := wickra.NewSma(14) // err is ErrInvalidParams on invalid params
if err != nil {
    panic(err)
}
defer sma.Close() // frees the handle (a finalizer is a backstop)

w := sma.WarmupPeriod() // updates until ready: 14
v := sma.Update(42.0)   // NaN while warming up
ready := sma.IsReady()  // false until warmed up
sma.Reset()             // back to a fresh state
```

The types that build bars, `RenkoBars` or `KagiBars` for instance, lack `WarmupPeriod` and
`IsReady` because they [do not warm up](Conventions#streaming-equals-batch).

Prefer `defer x.Close()` for prompt cleanup; a
`runtime.SetFinalizer` also frees the handle, so a missed `Close` never leaks
permanently.

## Streaming and batch side by side

```go
package main

import (
    "fmt"
    "math"

    wickra "github.com/wickra-lib/wickra-go/v2"
)

func main() {
    // 1. Streaming: feed Wilder's textbook example into RSI(14).
    rsi, _ := wickra.NewRsi(14)
    defer rsi.Close()
    prices := []float64{
        44.34, 44.09, 44.15, 43.61, 44.33, 44.83, 45.10, 45.42,
        45.84, 46.08, 45.89, 46.03, 45.61, 46.28, 46.28, 46.00,
    }
    for i, p := range prices {
        r := rsi.Update(p)
        if !math.IsNaN(r) { // NaN during the 15-bar warmup
            fmt.Printf("tick %2d  rsi=%.4f\n", i+1, r)
        }
    }

    // 2. Batch: one SMA(3) call over five prices writes NaN at warmup.
    sma, _ := wickra.NewSma(3)
    defer sma.Close()
    out := sma.Batch([]float64{1, 2, 3, 4, 5})
    // out -> { NaN, NaN, 2.0, 3.0, 4.0 }
    _ = out
}
```

The first RSI value lands on tick 15. For a whole slice at once `Batch` gives
[identical numbers](Conventions#streaming-equals-batch) with a single cgo call.

## The opt-in fast batch

Every single-output `Batch` has a `BatchInto(dst, ...)` form that writes into a
slice you reuse (destination first, as `copy` does), and a `BatchFast` /
`BatchFastInto` twin; MACD, `MacdFix` and Bollinger Bands have a record-slice
`BatchFast`:

```go
out := make([]float64, len(prices))
sma, _ := wickra.NewSma(20)
defer sma.Close()
sma.BatchInto(out, prices) // exact, no allocation

ema, _ := wickra.NewEma(20)
defer ema.Close()
fast := ema.BatchFast(prices) // or ema.BatchFastInto(out, prices)
```

For a hot backfill loop in Go, `BatchFastInto` reuses `out` and runs the SIMD kernel, paying with last-place rounding ([details](Streaming-vs-Batch#the-opt-in-fast-batch)).

## Multi-output indicators

Indicators with several outputs (MACD, Bollinger, ADX, …) return a value plus a
`bool` — `false` while warming up, `true` once a value is ready:

```go
macd, _ := wickra.NewMacdIndicator(12, 26, 9)
defer macd.Close()
for _, price := range feed {
    if m, ok := macd.Update(price); ok {
        fmt.Printf("macd=%.4f signal=%.4f hist=%.4f\n", m.Macd, m.Signal, m.Histogram)
    }
}
```

Indicators that read candles get the bar unpacked, not as a struct:
`atr.Update(open, high, low, close, volume, timestamp)`.

## A deeper example

[`examples/go/backtest`](https://github.com/wickra-lib/wickra/blob/main/examples/go/backtest/main.go)
runs a basket of indicators over an OHLCV series; the `examples/go/` directory
also has a multi-indicator streaming demo, multi-timeframe resampling, a
goroutine fan-out, three strategy examples, and Binance fetch/live examples.
Build and stage the C ABI once, then run any of them:

```bash
cargo build -p wickra-c --release
mkdir -p bindings/go/lib/linux_amd64                       # your GOOS_GOARCH
cp target/release/libwickra.so bindings/go/lib/linux_amd64/ # .dylib on macOS, wickra.dll on Windows
cd examples/go && go run ./streaming
```

## See also

- [Quickstart: C](Quickstart-C) — the C ABI hub the Go binding links against.
- [Streaming vs Batch](Streaming-vs-Batch) — why live code calls `Update` and not `Batch`.
- [Indicators overview](Indicators-Overview) — find the type for `NewXxx`.
- Source: [`bindings/go`](https://github.com/wickra-lib/wickra/tree/main/bindings/go)
