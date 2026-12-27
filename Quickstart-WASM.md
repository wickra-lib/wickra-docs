---
title: "WASM quickstart — wasm-pack, wickra-wasm in the browser"
description: "Run technical indicators in the browser: npm install wickra-wasm for a bundler, wasm-pack build --target web without one, then stream RSI and MACD."
---

# Quickstart: WASM

> **The browser computes what Rust computes.** `tests/golden.test.js` runs the WebAssembly build under Node against the Rust core's golden fixtures in CI ([tolerances](FAQ#do-all-the-language-bindings-compute-the-same-values)).

A five-minute tour of the Wickra WASM binding. The same Rust core that
powers the Python, Node.js, and Rust APIs is compiled to WebAssembly with
[wasm-bindgen](https://wasm-bindgen.github.io/wasm-bindgen/), so indicators run
entirely client-side — in a browser tab, a bundler build, or Node — with no
server round-trips.

## Install

The published package is `wickra-wasm` on npm:

```bash
npm install wickra-wasm
```

The npm package is built for the bundler target: its entry module imports the
`.wasm` file, which webpack 5 resolves with `experiments.asyncWebAssembly` and
Vite with `vite-plugin-wasm`.

## Build from source

To build the binding yourself you need [`wasm-pack`](https://github.com/wasm-bindgen/wasm-pack)
and the `wasm32-unknown-unknown` target:

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-pack

# Browser ES-module build (import directly from a <script type="module">):
wasm-pack build bindings/wasm --target web --release --features panic-hook

# Bundler build (Webpack / Vite / Rollup):
wasm-pack build bindings/wasm --target bundler --release --features panic-hook
```

`wasm-pack` writes the generated module, the `.wasm` binary, and TypeScript
definitions into `bindings/wasm/pkg/`. The `panic-hook` feature routes Rust
panics to `console.error` for readable stack traces during development.

## A first run (browser)

With a `--target web` build, import the generated module directly:

```html
<script type="module">
  import init, { version, SMA } from "./pkg/wickra_wasm.js";

  await init();                       // load and instantiate the .wasm binary
  console.log("wickra-wasm", version());

  const sma = new SMA(3);
  console.log(sma.batch([2, 4, 6, 8, 10]));
  // -> Float64Array [ NaN, NaN, 4, 6, 8 ]
</script>
```

`init()` must be awaited once before any indicator is constructed — it fetches
and instantiates the WebAssembly binary. After that the API mirrors the other
bindings. Only the `web` target has it: the npm package is the bundler build,
which the bundler instantiates on import, and exports the classes alone.

## Streaming

From here on the samples use the npm package:

```javascript
import { RSI } from "wickra-wasm";

const rsi = new RSI(14);
for (const price of liveFeed) {
  const value = rsi.update(price);    // number, or undefined during warmup
  if (value !== undefined && value > 70) {
    console.log("overbought");
  }
}
```

Every indicator is an incremental state machine: `update` advances the
indicator by exactly one input, so a browser charting app pays no cost for
recomputing history on each tick.

## Multi-output indicators

Indicators with several outputs return an object from `update` (`undefined` during
warmup). The best-known ones and their field names:

| Indicator           | `update` return shape                            |
|---------------------|--------------------------------------------------|
| `MACD`              | `{ macd, signal, histogram }`                    |
| `BollingerBands`    | `{ upper, middle, lower, stddev }`               |
| `Stochastic`        | `{ k, d }`                                       |
| `ADX`               | `{ plusDi, minusDi, adx }`                       |
| `Keltner`           | `{ upper, middle, lower }`                       |
| `Donchian`          | `{ upper, middle, lower }`                       |
| `Aroon`             | `{ up, down }`                                   |
| `SuperTrend`        | `{ value, direction }`                           |

```javascript
import { MACD } from "wickra-wasm";

const macd = new MACD(12, 26, 9);
let last;
for (let i = 0; i < 40; i++) {
  last = macd.update(100 + i * 0.5);  // undefined during warmup, else { macd, signal, histogram }
}
console.log(last);
```

`batch` returns a flat `Float64Array`; multi-output indicators interleave
their fields per row (e.g. MACD: `[macd0, signal0, hist0, macd1, ...]`). The
exact layout is documented in the generated `pkg/wickra_wasm.d.ts`.

> Since `wickra-wasm@0.2.1`, every candle-input indicator (ATR, ADX,
> WilliamsR, CCI, MFI, PSAR, Keltner, Donchian, VWAP, RollingVWAP,
> AwesomeOscillator, Aroon, Stochastic, OBV, and the rest of the
> volume / volatility / trailing-stop / price-statistics families) exposes
> the same streaming API as `MACD` here — `update`, `batch`, `reset`,
> `isReady` and `warmupPeriod`. Earlier releases only shipped `batch` for
> twelve of these classes; browser code no longer needs to replay `batch`
> on every tick.

## The opt-in fast batch

The single-output indicators — plus MACD, MACDFIX, Bollinger Bands, ATR, the Chaikin
oscillator and Pearson correlation — add `batchFast` and the caller-buffer
`batchInto` / `batchFastInto` next to `batch`:

```js
const out = new Float64Array(prices.length);
const fast = new EMA(20).batchFast(prices);   // Float64Array, NaN during warmup
new SMA(20).batchInto(prices, out);           // exact, into a reused buffer
new EMA(20).batchFastInto(prices, out);
```

For a long backfill before the first chart frame `batchFast` pays off; a chart that must match the streaming values exactly keeps `batch` ([trade-off](Streaming-vs-Batch#the-opt-in-fast-batch)).

## Errors

Unlike the Node binding (whose constructors clamp pathological values), the
WASM binding's constructors throw a JavaScript error for invalid parameters:

```javascript
try {
  new MACD(0, 0, 0);
} catch (e) {
  console.error("invalid MACD parameters:", e);
}
```

## A complete example

`examples/wasm/index.html` is a self-contained browser demo: it streams a
synthetic price series through six indicators and draws a live chart on a
`<canvas>`. Open it after a `--target web` build:

```bash
wasm-pack build bindings/wasm --target web --release --features panic-hook
# then serve the repository root and open examples/wasm/index.html
```

## See also

- [Quickstart: Node](Quickstart-Node) — the native (non-WASM) Node binding.
- [Streaming vs Batch](Streaming-vs-Batch) — why `update` is the primary
  entry point.
- [Indicators Overview](Indicators-Overview) — every indicator and its
  parameters.
- Source: [`bindings/wasm`](https://github.com/wickra-lib/wickra/tree/main/bindings/wasm)
