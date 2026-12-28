---
title: "Java quickstart — org.wickra:wickra on Maven Central"
description: "Wickra for Java 22+: the Foreign Function & Memory API (Panama), no JNI; run with --enable-native-access=ALL-UNNAMED and stream an RSI from Java."
---

# Quickstart: Java

> **Asserted against Rust's outputs.** The JUnit suite `GoldenAllTest` feeds each of the 515 indicators the fixture inputs in CI and compares the answers with the Rust core's ([how closely](FAQ#do-all-the-language-bindings-compute-the-same-values)).

A five-minute tour of the Wickra Java binding — a language shim on the C ABI
hub built on the Java Foreign Function & Memory API (Panama). Indicators are
`AutoCloseable`, so they live in try-with-resources blocks, and a batch can
write straight into a `MemorySegment`; you will update an RSI per price, batch
an SMA and take a MACD apart into its three series.

## Requirements

Java 22 or later (the FFM API is final since Java 22; no preview flag). The FFM
API is *restricted*, so pass `--enable-native-access=ALL-UNNAMED` when you run
your application.

## Install

The binding ships on Maven Central as `org.wickra:wickra` with the native
library prebuilt for every supported platform (Linux, macOS, Windows — x64 and
arm64); there is nothing to compile.

Maven:

```xml
<dependency>
  <groupId>org.wickra</groupId>
  <artifactId>wickra</artifactId>
  <version>2.2.2</version>
</dependency>
```

Gradle:

```kotlin
implementation("org.wickra:wickra:2.2.2")
```

## The class shape

Every indicator is an `AutoCloseable` class over an opaque native handle, with
the same operations as the C ABI underneath:

```java
import org.wickra.Sma;

try (Sma sma = new Sma(14)) {      // throws IllegalArgumentException on invalid params
    int w = sma.warmupPeriod();    // updates until ready: 14
    double v = sma.update(42.0);   // NaN while warming up
    boolean ready = sma.isReady(); // false until warmed up
    sma.reset();                   // back to a fresh state
} // freed at the end of the try-with-resources scope
```

You will not find `warmupPeriod()` or `isReady()` on `RenkoBars`, `KagiBars` and the like:
[bar builders](Conventions#streaming-equals-batch) work from the first candle.

Prefer try-with-resources for deterministic cleanup;
a `Cleaner` also frees the handle once the wrapper becomes unreachable, so a
missed `close()` never leaks permanently.

## Streaming and batch side by side

```java
import org.wickra.Rsi;
import org.wickra.Sma;

// 1. Streaming: feed Wilder's textbook example into RSI(14).
double[] prices = {
    44.34, 44.09, 44.15, 43.61, 44.33, 44.83, 45.10, 45.42,
    45.84, 46.08, 45.89, 46.03, 45.61, 46.28, 46.28, 46.00,
};
try (Rsi rsi = new Rsi(14)) {
    for (int i = 0; i < prices.length; i++) {
        double r = rsi.update(prices[i]);
        if (Double.isFinite(r)) { // NaN during the 15-bar warmup
            System.out.printf("tick %2d  rsi=%.4f%n", i + 1, r);
        }
    }
}

// 2. Batch: one SMA(3) call over five prices writes NaN at warmup.
try (Sma sma = new Sma(3)) {
    double[] out = sma.batch(new double[] {1, 2, 3, 4, 5});
    // out -> { NaN, NaN, 2.0, 3.0, 4.0 }
}
```

The first RSI value lands on tick 15. `batch` crosses into native code once for the whole
`double[]` and returns [what the loop returns](Conventions#streaming-equals-batch).

## The opt-in fast batch

Every single-output `batch` has `batchInto` over a caller array and over native
`MemorySegment`s, and a `batchFast` twin in all three forms; MACD, `MacdFix` and
Bollinger Bands have a record-array `batchFast`. None of them copies: the segments go
straight to the C ABI, and the array forms hand their arrays over in place
through a downcall linked critical with heap access, so the garbage collector
waits for the call:

```java
import java.lang.foreign.Arena;
import java.lang.foreign.MemorySegment;
import java.lang.foreign.ValueLayout;

double[] out = new double[prices.length];
try (Sma sma = new Sma(20)) {
    sma.batchInto(prices, out);                 // exact, into a reused array
}
try (Ema ema = new Ema(20); Arena arena = Arena.ofConfined()) {
    MemorySegment in = arena.allocateFrom(ValueLayout.JAVA_DOUBLE, prices);
    MemorySegment values = arena.allocate(ValueLayout.JAVA_DOUBLE, prices.length);
    ema.batchFastInto(in, values);              // zero-copy
}
```

`batchFastInto` with a `MemorySegment` is the zero-copy fast path; how far its values may sit from `batch`, and for which indicators, is on [Streaming vs Batch](Streaming-vs-Batch#the-opt-in-fast-batch).

## Multi-output indicators

Indicators with several outputs (MACD, Bollinger, ADX, …) return a `record` —
`null` while warming up, a value once one is ready:

```java
import org.wickra.MacdIndicator;
import org.wickra.MacdOutput;

try (MacdIndicator macd = new MacdIndicator(12, 26, 9)) {
    for (double price : feed) {
        MacdOutput m = macd.update(price);
        if (m != null) {
            System.out.printf("macd=%.4f signal=%.4f hist=%.4f%n",
                m.macd(), m.signal(), m.histogram());
        }
    }
}
```

There is no candle class to build. An ATR takes the values directly:
`atr.update(open, high, low, close, volume, timestamp)`.

## A deeper example

[`examples/java`](https://github.com/wickra-lib/wickra/tree/main/examples/java)
runs a basket of indicators over an OHLCV series; the directory also has a
multi-indicator streaming demo, multi-timeframe resampling, a parallel-streams
fan-out, three strategy examples, and Binance fetch/live examples. Build the C
ABI once, install the binding, then run any of them:

```bash
cargo build -p wickra-c --release
mvn -f bindings/java install -DskipTests
mvn -f examples/java compile
mvn -f examples/java exec:exec -Dexec.mainClass=org.wickra.examples.Streaming
```

## See also

- [Quickstart: C](Quickstart-C) — the C ABI hub the Java binding links against.
- [Streaming vs Batch](Streaming-vs-Batch) — what each path costs and when to use it.
- [Indicators overview](Indicators-Overview) — every class, its parameters and outputs.
- Source: [`bindings/java`](https://github.com/wickra-lib/wickra/tree/main/bindings/java)
