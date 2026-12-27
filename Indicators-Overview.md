---
title: "All 515 technical indicators — list by family"
description: "All 515 Wickra indicators in 24 families, with formula summary, input and output types, range, default parameters and warmup period for each."
---

# Indicators Overview

Wickra ships **515 indicators** organised into **twenty-four families**. Each
family collects indicators that answer the same kind of question, so the
taxonomy here maps one-to-one onto the
`crates/wickra-core/src/indicators/` source layout.

Every indicator is an incremental state machine that consumes one input at a time
and produces either `Option<f64>` (Rust), `float | None` (Python), or
`number | null` (Node). Inputs are either a `f64` close price or an OHLCV
`Candle` (Rust) / dict-or-tuple (Python) / column arrays (Node). The full
trait surface and warmup-period semantics are covered in
[Quickstart: Rust](Quickstart-Rust) and [Warmup Periods](Warmup-Periods).

The "Output range" column is the value bounds an indicator emits once warm;
"unbounded" means it tracks the price scale of the input. The "Warmup" column
quotes `warmup_period()` as the indicator reports it — the **exact**
first-emission index: the first non-`None` output lands on input
`warmup_period()` (0-indexed `warmup_period() - 1`).

The twenty-four families:

| # | Family | Count | What it answers |
|---|--------|-------|-----------------|
| 1 | [Moving Averages](#moving-averages) | 26 | Where is the smoothed trend line? |
| 2 | [Momentum Oscillators](#momentum-oscillators) | 33 | How fast is price changing; is it overbought? |
| 3 | [Trend & Directional](#trend-directional) | 28 | Is there a trend, and which way? |
| 4 | [Price Oscillators](#price-oscillators) | 15 | Difference-of-averages momentum around zero. |
| 5 | [Volatility & Bands](#volatility-bands) | 26 | How wide is the range; where are the envelopes? |
| 6 | [Bands & Channels](#bands-channels) | 16 | Price-envelope overlays beyond the volatility staples. |
| 7 | [Trailing Stops](#trailing-stops) | 19 | Where is the stop-loss for this trend? |
| 8 | [Volume](#volume) | 26 | Is volume confirming the move? |
| 9 | [Price Statistics](#price-statistics) | 54 | Per-bar price transforms and rolling regressions / statistics. |
| 10 | [Ehlers / Cycle (DSP)](#ehlers-cycle-dsp) | 29 | Cycle-extracting DSP filters and phase-aware tools. |
| 11 | [Pivots & S/R](#pivots-s-r) | 12 | Session-anchored pivot levels and swing detectors. |
| 12 | [DeMark](#demark) | 19 | Tom DeMark's exhaustion / setup / countdown family. |
| 13 | [Ichimoku & Charts](#ichimoku-charts) | 7 | Japanese cloud chart and smoothed candles. |
| 14 | [Candlestick Patterns](#candlestick-patterns) | 66 | Classical 1- / 2- / 3-bar candle patterns. |
| 15 | [Market Profile](#market-profile) | 10 | Session value-area / opening-range / IB levels. |
| 16 | [Risk / Performance](#risk-performance) | 29 | Risk-adjusted return, drawdown, and tail-risk metrics. |
| 17 | [Microstructure](#microstructure) | 20 | Order-book, trade-flow, price-impact and footprint analytics. |
| 18 | [Derivatives](#derivatives) | 17 | Funding, open-interest, positioning, flow and basis on a perp/futures feed. |
| 19 | [Alt-Chart Bars](#alt-chart-bars) | 10 | Price-driven Renko / Kagi / Point & Figure bar builders. |
| 20 | [Market Breadth](#market-breadth) | 15 | Universe-wide advance/decline participation. |
| 21 | [Seasonality & Session](#seasonality-session) | 12 | When in the day / week / month does this happen? |
| 22 | [Chart Patterns](#chart-patterns) | 8 | Swing-based classical chart patterns — double/triple tops, head & shoulders, triangles, wedges, flags, rectangles, cup & handle. |
| 23 | [Harmonic Patterns](#harmonic-patterns) | 8 | Fibonacci-ratio XABCD patterns — Gartley, Bat, Butterfly, Crab, Shark, Cypher, AB=CD, Three Drives. |
| 24 | [Fibonacci](#fibonacci) | 10 | Swing-based Fibonacci tooling — retracement, extension, projection, auto-fib, golden pocket, confluence, fan, arcs, channel, time zones. |

## Naming across bindings

The deep-dive page title — and the Rust core type — is each indicator's
**canonical name**. The bindings expose it under three conventions:

- **C#, Go, Java, R** use the canonical PascalCase name unchanged, e.g.
  `AutocorrelationPeriodogram(10, 48)`.
- **C / C++** call `wickra_<snake_case>_new(...)`; the opaque handle type keeps
  the canonical PascalCase (`struct AutocorrelationPeriodogram`).
- **Python, Node.js, WASM** use TA-Lib-style names: classic acronyms are
  uppercased (`Sma` → `SMA`, `Rsi` → `RSI`, `Atr` → `ATR`), most other
  indicators keep the canonical name, and the 42 below carry a distinct short
  alias you cannot derive mechanically.

So a snippet documented as `AutocorrelationPeriodogram` is `ta.AUTOCORRPGRAM(...)`
in Python and `new ta.AUTOCORRPGRAM(...)` in Node.js. The table maps the
canonical name (left — used by the docs, C, C++, C#, Go, Java, R) to the native
alias (right — used by Python, Node.js, WASM):

| Canonical name (docs · C · C++ · C# · Go · Java · R) | Python · Node.js · WASM alias |
|---|---|
| `AnchoredRsi` | `AnchoredRSI` |
| `AnchoredVwap` | `AnchoredVWAP` |
| `AutocorrelationPeriodogram` | `AUTOCORRPGRAM` |
| `BandpassFilter` | `BANDPASS` |
| `ConnorsRsi` | `ConnorsRSI` |
| `CorrelationTrendIndicator` | `CTI` |
| `FisherRsi` | `FisherRSI` |
| `GeneralizedDema` | `GD` |
| `GeometricMa` | `GMA` |
| `HighpassFilter` | `HIGHPASS` |
| `HtPhasor` | `HT_PHASOR` |
| `IntradayMomentumIndex` | `IMI` |
| `LaguerreRsi` | `LaguerreRSI` |
| `MacdIndicator` | `MACD` |
| `MedianMa` | `MedianMA` |
| `MinusDi` | `MINUS_DI` |
| `MinusDm` | `MINUS_DM` |
| `PlusDi` | `PLUS_DI` |
| `PlusDm` | `PLUS_DM` |
| `RollingMinMaxScaler` | `ROLLINGMINMAX` |
| `RollingVwap` | `RollingVWAP` |
| `RviVolatility` | `RVIVolatility` |
| `SampleEntropy` | `SAMPLEENT` |
| `ShannonEntropy` | `SHANNONENT` |
| `SineWeightedMa` | `SWMA` |
| `StochasticCci` | `StochasticCCI` |
| `StochRsi` | `StochRSI` |
| `TdCombo` | `TDCombo` |
| `TdCountdown` | `TDCountdown` |
| `TdDeMarker` | `TDDeMarker` |
| `TdDWave` | `TDDWave` |
| `TdLines` | `TDLines` |
| `TdOpen` | `TDOpen` |
| `TdPressure` | `TDPressure` |
| `TdRiskLevel` | `TDRiskLevel` |
| `TdSequential` | `TDSequential` |
| `TdSetup` | `TDSetup` |
| `TtmTrend` | `TTM_TREND` |
| `UniversalOscillator` | `UNIVERSALOSC` |
| `WavePm` | `WAVE_PM` |
| `ZeroLagMacd` | `ZeroLagMACD` |

## Moving Averages

Smooth the price series to surface direction. All are single-input,
single-output (`f64 → f64`) except `Vwma`, which weights by volume.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`Sma`](/Indicators/Indicator-Sma) | Equal-weighted rolling mean over `period` closes. | `f64` | `f64` | unbounded (price scale) | `period` | `period` |
| [`Ema`](/Indicators/Indicator-Ema) | EMA with `α = 2 / (period + 1)`, SMA-seeded. | `f64` | `f64` | unbounded (price scale) | `period` | `period` |
| [`Wma`](/Indicators/Indicator-Wma) | Linear weights `1, 2, …, period`; newest bar matters most. | `f64` | `f64` | unbounded (price scale) | `period` | `period` |
| [`Dema`](/Indicators/Indicator-Dema) | Mulloy's `2·EMA − EMA(EMA)`; removes first-order EMA lag. | `f64` | `f64` | unbounded (price scale) | `period` | `2·period − 1` |
| [`Tema`](/Indicators/Indicator-Tema) | Mulloy's `3·EMA − 3·EMA(EMA) + EMA(EMA(EMA))`. | `f64` | `f64` | unbounded (price scale) | `period` | `3·period − 2` |
| [`Hma`](/Indicators/Indicator-Hma) | Hull's near-zero-lag `WMA(2·WMA(n/2) − WMA(n), √n)`. | `f64` | `f64` | unbounded (price scale) | `period` | `period + round(√period) − 1` |
| [`Kama`](/Indicators/Indicator-Kama) | Kaufman's adaptive average; efficiency ratio picks α per bar. | `f64` | `f64` | unbounded (price scale) | `(er_period=10, fast=2, slow=30)` | `er_period + 1` |
| [`Smma`](/Indicators/Indicator-Smma) | Wilder's RMA: SMA-seeded exponential average, `1/period` factor. | `f64` | `f64` | unbounded (price scale) | `period` | `period` |
| [`Trima`](/Indicators/Indicator-Trima) | A `period`-window SMA applied twice; triangular weights. | `f64` | `f64` | unbounded (price scale) | `period` | `period` |
| [`Zlema`](/Indicators/Indicator-Zlema) | EMA of the de-lagged series `2·price − price[lag]`. | `f64` | `f64` | unbounded (price scale) | `period` | `lag + period` |
| [`T3`](/Indicators/Indicator-T3) | Tillson's six-EMA cascade recombined with a volume factor `v`. | `f64` | `f64` | unbounded (price scale) | `(period, v=0.7)` (Python) | `6·period − 5` |
| [`Vwma`](/Indicators/Indicator-Vwma) | Rolling mean of closes weighted by each bar's volume. | `Candle` | `f64` | unbounded (price scale) | `period` | `period` |
| [`Alma`](/Indicators/Indicator-Alma) | Gaussian-weighted MA, kernel centred at `offset · (period − 1)`. | `f64` | `f64` | unbounded (price scale) | `(period=9, offset=0.85, sigma=6.0)` | `period` |
| [`McGinleyDynamic`](/Indicators/Indicator-McGinleyDynamic) | Self-adjusting MA, `MD + (price − MD) / (0.6 · period · (price / MD)⁴)`. | `f64` | `f64` | unbounded (price scale) | `period` (10 in Python) | `period` |
| [`Frama`](/Indicators/Indicator-Frama) | Ehlers' fractal-dimension-adaptive EMA over close-only window halves. | `f64` | `f64` | unbounded (price scale) | `period=16` (even) | `period` |
| [`Vidya`](/Indicators/Indicator-Vidya) | EMA whose alpha scales with \|CMO(cmo_period)\| / 100. | `f64` | `f64` | unbounded (price scale) | `(period=14, cmo_period=9)` | `cmo_period + 1` |
| [`Jma`](/Indicators/Indicator-Jma) | Jurik MA — three-stage filter reconstruction. | `f64` | `f64` | unbounded (price scale) | `(period=14, phase=0, power=2)` | `1` |
| [`Alligator`](/Indicators/Indicator-Alligator) | Three `Smma`s of `(high + low) / 2`: Jaw / Teeth / Lips. | `Candle` | `AlligatorOutput` (3) | unbounded (price scale) | `(jaw=13, teeth=8, lips=5)` | `max(jaw, teeth, lips)` |
| [`Evwma`](/Indicators/Indicator-Evwma) | Elastic volume-weighted recurrence over a rolling window. | `Candle` | `f64` | unbounded (price scale) | `period` (20 in Python) | `period` |
| [`AdaptiveLaguerreFilter`](/Indicators/Indicator-AdaptiveLaguerreFilter) | Four-stage Laguerre filter whose damping adapts to tracking error. | `f64` | `f64` | price-bounded (no overshoot) | `period` | `period` |
| [`Ehma`](/Indicators/Indicator-Ehma) | Exponential Hull MA — `EMA(2·EMA(n/2) − EMA(n), √n)`, low lag. | `f64` | `f64` | unbounded (price scale) | `period` | `period + round(√period) − 1` |
| [`GeneralizedDema`](/Indicators/Indicator-GeneralizedDema) | Tillson volume-factor double EMA `(1 + v)·EMA − v·EMA(EMA)`. | `f64` | `f64` | unbounded (price scale) | `(period, v=0.7)` | `2·period − 1` |
| [`GeometricMa`](/Indicators/Indicator-GeometricMa) | Rolling geometric mean of the last `period` prices. | `f64` | `f64` | `(0, ∞)` | `period` | `period` |
| [`HoltWinters`](/Indicators/Indicator-HoltWinters) | Holt double-exp smoothing (level + trend); one-step forecast. | `f64` | `f64` | unbounded (price scale) | `(alpha=0.2, beta=0.1)` | `2` |
| [`MedianMa`](/Indicators/Indicator-MedianMa) | Rolling median of the last `period` prices (outlier-robust). | `f64` | `f64` | unbounded (window min/max) | `period` | `period` |
| [`SineWeightedMa`](/Indicators/Indicator-SineWeightedMa) | Sine-weighted MA (half-cycle weights, centre-heavy). | `f64` | `f64` | unbounded (price scale) | `period` | `period` |

## Momentum Oscillators

Measure the *rate* of price change. Several are bounded by construction
(0–100 / ±100 oscillators), the rest are difference-driven.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`Rsi`](/Indicators/Indicator-Rsi) | Wilder's RSI; smoothed `gain / (gain + loss) × 100`. | `f64` | `f64` | `[0, 100]` | `period = 14` (Python) | `period + 1` |
| [`AnchoredRsi`](/Indicators/Indicator-AnchoredRsi) | Cumulative RSI from a user-set anchor bar (RSI of the whole leg). | `f64` | `f64` | `[0, 100]` | (set anchor via `set_anchor()`) | `2` |
| [`Stochastic`](/Indicators/Indicator-Stochastic) | `%K = (close − low_n)/(high_n − low_n) × 100`, smoothed into `%D`. | `Candle` | `(k, d)` | each in `[0, 100]` | `(k_period=14, d_period=3)` (Python) | `k_period + d_period − 1` |
| [`Cci`](/Indicators/Indicator-Cci) | `(typical − SMA(typical)) / (0.015 · mean_dev)`. | `Candle` | `f64` | unbounded (typically `±100`–`±200`) | `period = 20` (Python) | `period` |
| [`Roc`](/Indicators/Indicator-Roc) | `(price − price_n) / price_n × 100`; raw percentage change. | `f64` | `f64` | unbounded around zero | `period` | `period + 1` |
| [`WilliamsR`](/Indicators/Indicator-WilliamsR) | `−100 × (high_n − close) / (high_n − low_n)`. | `Candle` | `f64` | `[−100, 0]` | `period = 14` (Python) | `period` |
| [`Mfi`](/Indicators/Indicator-Mfi) | "Volume-weighted RSI": Wilder smoothing of money-flow ratios. | `Candle` | `f64` | `[0, 100]` | `period = 14` (Python) | `period + 1` |
| [`AwesomeOscillator`](/Indicators/Indicator-AwesomeOscillator) | `SMA(median, fast) − SMA(median, slow)`; zero-line crossover. | `Candle` | `f64` | unbounded around zero | `(fast=5, slow=34)` (Python) | `slow_period` |
| [`Mom`](/Indicators/Indicator-Mom) | `price − price[period]`; raw price-difference momentum. | `f64` | `f64` | unbounded around zero | `period = 10` (Python) | `period + 1` |
| [`Cmo`](/Indicators/Indicator-Cmo) | Chande Momentum Oscillator; `100·(Σgain − Σloss)/(Σgain + Σloss)`. | `f64` | `f64` | `[−100, 100]` | `period = 14` (Python) | `period + 1` |
| [`Tsi`](/Indicators/Indicator-Tsi) | True Strength Index; double-EMA-smoothed momentum ratio. | `f64` | `f64` | ≈ `[−100, 100]` | `(long=25, short=13)` (Python) | `long + short` |
| [`Pmo`](/Indicators/Indicator-Pmo) | DecisionPoint Price Momentum Oscillator; doubly-smoothed ROC. | `f64` | `f64` | unbounded around zero | `(smoothing1=35, smoothing2=20)` (Python) | `2` |
| [`StochRsi`](/Indicators/Indicator-StochRsi) | Stochastic Oscillator applied to the RSI series. | `f64` | `f64` | `[0, 100]` | `(rsi_period=14, stoch_period=14)` (Python) | `rsi_period + stoch_period` |
| [`UltimateOscillator`](/Indicators/Indicator-UltimateOscillator) | Larry Williams' weighted three-timeframe buying-pressure oscillator. | `Candle` | `f64` | `[0, 100]` | `(short=7, mid=14, long=28)` (Python) | `max(short,mid,long) + 1` |
| [`Rvi`](/Indicators/Indicator-Rvi) | `SMA(sym(close − open), period) / SMA(sym(high − low), period)`, `sym` = 1-2-2-1 / 6 weighting. | `Candle` | `f64` | unbounded (typically `(−1, 1)`) | `period = 10` (Python) | `period + 3` |
| [`Pgo`](/Indicators/Indicator-Pgo) | `(close − SMA(close, period)) / EMA(TR, period)`. | `Candle` | `f64` | unbounded | `period = 14` (Python) | `period` |
| [`Kst`](/Indicators/Indicator-Kst) | Pring's `1·RCMA_1 + 2·RCMA_2 + 3·RCMA_3 + 4·RCMA_4`, plus SMA signal. | `f64` | `(kst, signal)` | unbounded | 9 periods, see deep-dive | longest `roc_i + sma_i` + `signal − 1` |
| [`Smi`](/Indicators/Indicator-Smi) | Blau's doubly-EMA-smoothed close-vs-range displacement. | `Candle` | `f64` | `[−100, 100]` | `(period=5, d=3, d2=3)` | `period + d + d2 − 2` |
| [`LaguerreRsi`](/Indicators/Indicator-LaguerreRsi) | Ehlers' 4-stage Laguerre filter with RSI up/down accumulator. | `f64` | `f64` | `[0, 100]` (clamped) | `gamma = 0.5` | `1` |
| [`ConnorsRsi`](/Indicators/Indicator-ConnorsRsi) | Average of `RSI(close)`, `RSI(streak)`, percentile-rank of returns. | `f64` | `f64` | `[0, 100]` | `(3, 2, 100)` | `max(period_rsi+1, period_streak+2, period_rank+1)` |
| [`Inertia`](/Indicators/Indicator-Inertia) | `LinearRegression(RelativeVolatilityIndex(close, rvi_period), linreg_period)` (Dorsey). | `Candle` | `f64` | ≈ `[0, 100]` (centred on 50; the regression endpoint can overshoot) | `(rvi=14, linreg=20)` | `RVI warmup + linreg_period − 1` |
| [`Rocp`](/Indicators/Indicator-Rocp) | Rate of Change Percentage; `(close − close[period]) / close[period]`. | `f64` | `f64` | unbounded around zero | `period` required | `period` |
| [`Rocr`](/Indicators/Indicator-Rocr) | Rate of Change Ratio; `close / close[period]`. | `f64` | `f64` | `> 0` around `1` | `period` required | `period` |
| [`Rocr100`](/Indicators/Indicator-Rocr100) | Rate of Change Ratio ×100; `close / close[period] · 100`. | `f64` | `f64` | `> 0` around `100` | `period` required | `period` |
| [`DerivativeOscillator`](/Indicators/Indicator-DerivativeOscillator) | Brown's double-EMA-smoothed RSI minus an SMA signal; zero-centered histogram. | `f64` | `f64` | unbounded (around `0`) | `(14, 5, 3, 9)` | `rsi_period + smooth1 + smooth2 + signal − 2` |
| [`DisparityIndex`](/Indicators/Indicator-DisparityIndex) | Percentage gap between price and its SMA (the Japanese *kairi*). | `f64` | `f64` | unbounded (around `0`) | `period` | `period` |
| [`DynamicMomentumIndex`](/Indicators/Indicator-DynamicMomentumIndex) | Chande RSI whose lookback shortens as volatility rises. | `f64` | `f64` | `[0, 100]` | `period` (14) | `31` |
| [`ElderRay`](/Indicators/Indicator-ElderRay) | Bull/Bear Power: each bar's high/low vs. an EMA of close. | `Candle` | `ElderRayOutput` (2) | unbounded (bull `>0`, bear `<0`) | `period` (13) | `period` |
| [`FisherRsi`](/Indicators/Indicator-FisherRsi) | Fisher transform of a normalised RSI; sharp symmetric extremes. | `f64` | `f64` | ≈ `[−3.8, 3.8]` | `period` | `period + 1` |
| [`IntradayMomentumIndex`](/Indicators/Indicator-IntradayMomentumIndex) | RSI built from the candle body (open→close). | `Candle` | `f64` | `[0, 100]` | `period` | `period` |
| [`Qqe`](/Indicators/Indicator-Qqe) | Smoothed RSI with an "ATR-of-RSI" trailing line. | `f64` | `QqeOutput` (2) | `[0, 100]`-ish | `(14, 5, 4.236)` | `72` (defaults) |
| [`Rmi`](/Indicators/Indicator-Rmi) | Wilder RSI over a multi-bar momentum lookback. | `f64` | `f64` | `[0, 100]` | `(period, momentum)` | `momentum + period` |
| [`Rsx`](/Indicators/Indicator-Rsx) | Jurik-smoothed, low-noise RSI. | `f64` | `f64` | `[0, 100]` | `length` | `length + 1` |
| [`StochasticCci`](/Indicators/Indicator-StochasticCci) | Stochastic oscillator over the CCI; bounded `[0, 100]`. | `Candle` | `f64` | `[0, 100]` | `period` | `2·period − 1` |

## Trend & Directional {#trend-directional}

Answer whether a trend exists and which way it points — directional systems,
crossover packages and trend-versus-range filters.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`MacdIndicator`](/Indicators/Indicator-MacdIndicator) | `EMA(fast) − EMA(slow)` plus a signal EMA and the histogram. | `f64` | `(macd, signal, histogram)` | unbounded around zero | `(fast=12, slow=26, signal=9)` (Python) | `slow + signal − 1` |
| [`Adx`](/Indicators/Indicator-Adx) | Wilder's directional system: `+DI`, `−DI` and the `ADX` strength index. | `Candle` | `(plus_di, minus_di, adx)` | each in `[0, 100]` | `period = 14` (Python) | `2·period` |
| [`Adxr`](/Indicators/Indicator-Adxr) | Wilder's ADX-rating: average of `ADX_t` and `ADX_{t − (period − 1)}`. | `Candle` | `f64` | `[0, 100]` | `period = 14` (Python) | `3·period − 1` |
| [`Aroon`](/Indicators/Indicator-Aroon) | Bars-since-high and bars-since-low scaled to `[0, 100]`. | `Candle` | `(up, down)` | each in `[0, 100]` | `period = 14` (Python) | `period + 1` |
| [`Trix`](/Indicators/Indicator-Trix) | Rate of change of a triple-smoothed EMA, `× 10000`. | `f64` | `f64` | unbounded around zero | `period = 15` (Python) | `3·period − 1` |
| [`AroonOscillator`](/Indicators/Indicator-AroonOscillator) | `AroonUp − AroonDown`; the two Aroon lines as one gauge. | `Candle` | `f64` | `[−100, 100]` | `period = 14` (Python) | `period + 1` |
| [`Vortex`](/Indicators/Indicator-Vortex) | Vortex Indicator `VI+` / `VI−`; crossings mark trend onset. | `Candle` | `(plus, minus)` | each `>= 0` | `period = 14` (Python) | `period + 1` |
| [`Rwi`](/Indicators/Indicator-Rwi) | Poulos' Random Walk Index: actual displacement vs `ATR_i · sqrt(i)`. | `Candle` | `(high, low)` | each `>= 0` | `period = 14` (Python) | `period` |
| [`Tii`](/Indicators/Indicator-Tii) | Share of recent SMA-deviations that are positive, scaled to `[0, 100]`. | `f64` | `f64` | `[0, 100]` | `(sma_period=60, dev_period=30)` (Python) | `sma_period + dev_period − 1` |
| [`WaveTrend`](/Indicators/Indicator-WaveTrend) | LazyBear: 3-stage EMA cascade through the typical-price channel index. | `Candle` | `(wt1, wt2)` | typically `[-100, +100]` | `(channel=10, average=21, signal=4)` (Python) | `2·channel + average + signal − 3` |
| [`MassIndex`](/Indicators/Indicator-MassIndex) | Dorsey's range-expansion sum of the EMA-of-range ratio. | `Candle` | `f64` | `> 0` | `(ema_period=9, sum_period=25)` (Python) | `2·ema_period + sum_period − 2` |
| [`ChoppinessIndex`](/Indicators/Indicator-ChoppinessIndex) | Summed true range over the high-low span, log-scaled. | `Candle` | `f64` | ≈ `[0, 100]` (a gap into a short window can exceed 100) | `period = 14` (Python) | `period` |
| [`VerticalHorizontalFilter`](/Indicators/Indicator-VerticalHorizontalFilter) | Net price move divided by total move over `period`. | `f64` | `f64` | `[0, 1]` | `period = 28` (Python) | `period + 1` |
| [`MacdFix`](/Indicators/Indicator-MacdFix) | TA-Lib MACDFIX — fast/slow EMAs with fixed constants 0.15 / 0.075; only the signal period is tunable. | `f64` | `(macd, signal, histogram)` | unbounded | `signal` required | `26 + signal − 1` |
| [`MacdExt`](/Indicators/Indicator-MacdExt) | MACD with a selectable MA type (SMA/EMA/WMA/DEMA/TEMA/TRIMA) per line. | `f64` | `(macd, signal, histogram)` | unbounded | `(fast, fast_type, slow, slow_type, signal, signal_type)` | `slow + signal − 1` for SMA, EMA, WMA |
| [`PlusDm`](/Indicators/Indicator-PlusDm) | Wilder-smoothed plus directional movement (`+DM`). | `Candle` | `f64` | `>= 0` | `period` required | `period` |
| [`MinusDm`](/Indicators/Indicator-MinusDm) | Wilder-smoothed minus directional movement (`−DM`). | `Candle` | `f64` | `>= 0` | `period` required | `period` |
| [`PlusDi`](/Indicators/Indicator-PlusDi) | Plus Directional Indicator; `100·smoothed(+DM)/smoothed(TR)`. | `Candle` | `f64` | `[0, 100]` | `period` required | `period` |
| [`MinusDi`](/Indicators/Indicator-MinusDi) | Minus Directional Indicator; `100·smoothed(−DM)/smoothed(TR)`. | `Candle` | `f64` | `[0, 100]` | `period` required | `period` |
| [`Dx`](/Indicators/Indicator-Dx) | Directional Movement Index; `100·abs(+DI − −DI)/(+DI + −DI)`. | `Candle` | `f64` | `[0, 100]` | `period` required | `period` |
| [`TrendLabel`](/Indicators/Indicator-TrendLabel) | Discrete trend state from the sign of the rolling OLS slope. | `f64` | `f64` | `{−1, 0, 1}` | `period >= 2` | `period` |
| [`GatorOscillator`](/Indicators/Indicator-GatorOscillator) | Alligator convergence/divergence as a two-sided histogram. | `Candle` | `GatorOscillatorOutput` (2) | `upper ≥ 0`, `lower ≤ 0` | `(13, 8, 5)` | `max(jaw, teeth, lips)` |
| [`KasePermissionStochastic`](/Indicators/Indicator-KasePermissionStochastic) | Double-smoothed stochastic fast/slow permission filter. | `Candle` | `KasePermissionStochasticOutput` (2) | `[0, 100]` per line | `(length=9, smooth=3)` | `length + 2·smooth − 2` |
| [`PolarizedFractalEfficiency`](/Indicators/Indicator-PolarizedFractalEfficiency) | Direction-signed trend efficiency (straight vs. jagged path). | `f64` | `f64` | `(−100, +100)` | `(period, smoothing)` | `period + smoothing` |
| [`Qstick`](/Indicators/Indicator-Qstick) | Running average of the candle body `close − open`. | `Candle` | `f64` | unbounded (price units) | `period` | `period` |
| [`TrendStrengthIndex`](/Indicators/Indicator-TrendStrengthIndex) | Signed `r²` of a linear regression of price vs. time. | `f64` | `f64` | `[−1, +1]` | `period >= 2` | `period` |
| [`TtmTrend`](/Indicators/Indicator-TtmTrend) | `±1` by whether close is above the SMA of median prices. | `Candle` | `f64` | `{+1, −1}` | `period` (6) | `period` |
| [`WavePm`](/Indicators/Indicator-WavePm) | Kase variance-normalised peak-momentum statistic. | `f64` | `f64` | `[0, 100)` | `(length=32, smoothing)` | `2·length + smoothing − 1` |

## Price Oscillators

Difference-of-averages and intrabar oscillators that swing around a zero line.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`Ppo`](/Indicators/Indicator-Ppo) | Percentage Price Oscillator; `100·(EMA_fast − EMA_slow)/EMA_slow`. | `f64` | `f64` | unbounded around zero (percent) | `(fast=12, slow=26)` (Python) | `slow` |
| [`Dpo`](/Indicators/Indicator-Dpo) | Detrended Price Oscillator; `price[t − period/2 − 1] − SMA(period)`. | `f64` | `f64` | unbounded around zero | `period = 20` (Python) | `max(period, period/2 + 2)` |
| [`Coppock`](/Indicators/Indicator-Coppock) | Coppock Curve; `WMA(ROC(long) + ROC(short), wma_period)`. | `f64` | `f64` | unbounded around zero | `(roc_long=14, roc_short=11, wma_period=10)` (Python) | `max(roc_long, roc_short) + wma_period` |
| [`AcceleratorOscillator`](/Indicators/Indicator-AcceleratorOscillator) | `AO − SMA(AO, signal)`; the acceleration of momentum. | `Candle` | `f64` | unbounded around zero | `(ao_fast=5, ao_slow=34, signal_period=5)` (Python) | `ao_slow + signal_period − 1` |
| [`BalanceOfPower`](/Indicators/Indicator-BalanceOfPower) | `(close − open) / (high − low)`; intrabar buyer/seller control. | `Candle` | `f64` | `[−1, +1]` | (no parameters) | `1` |
| [`Apo`](/Indicators/Indicator-Apo) | Absolute Price Oscillator; raw `EMA_fast − EMA_slow`. | `f64` | `f64` | unbounded around zero | `(fast=12, slow=26)` (Python) | `slow` |
| [`AwesomeOscillatorHistogram`](/Indicators/Indicator-AwesomeOscillatorHistogram) | `AO − AO_{t−lookback}`; differenced Awesome Oscillator. | `Candle` | `f64` | unbounded around zero | `(fast=5, slow=34, lookback=5)` (Python) | `slow + lookback` |
| [`Cfo`](/Indicators/Indicator-Cfo) | Chande Forecast Oscillator; `100·(close − linreg_endpoint)/close`. | `f64` | `f64` | unbounded around zero (percent) | `period = 14` (Python) | `period` |
| [`ZeroLagMacd`](/Indicators/Indicator-ZeroLagMacd) | MACD with ZLEMA in place of EMA; faster, slightly noisier. | `f64` | `(macd, signal, histogram)` | unbounded around zero | `(fast=12, slow=26, signal=9)` | `~50` |
| [`ElderImpulse`](/Indicators/Indicator-ElderImpulse) | Alexander Elder's `(EMA-slope, MACD-hist-slope)` regime classifier. | `f64` | `f64` (-1, 0, +1) | `{-1, 0, +1}` | `(ema_period=13, macd...)` (Python) | `max(ema, slow + signal − 1) + 1` |
| [`Stc`](/Indicators/Indicator-Stc) | Schaff Trend Cycle; double-stochastic of MACD. | `f64` | `f64` | `[0, 100]` | `(fast=23, slow=50, cycle=10)` (Python) | `slow + 2 · (cycle − 1)` |
| [`TsfOscillator`](/Indicators/Indicator-TsfOscillator) | Time Series Forecast Oscillator; `100·(close − TSF)/close` (one bar ahead). | `f64` | `f64` | unbounded around zero (percent) | `period = 14` (Python) | `period` |
| [`MacdHistogram`](/Indicators/Indicator-MacdHistogram) | Standalone MACD histogram; `macd − signal`. | `f64` | `f64` | unbounded around zero | `(fast=12, slow=26, signal=9)` (Python) | `slow + signal − 1` |
| [`PpoHistogram`](/Indicators/Indicator-PpoHistogram) | PPO histogram; `ppo − EMA(ppo, signal)`, scale-free. | `f64` | `f64` | unbounded around zero (percent) | `(fast=12, slow=26, signal=9)` (Python) | `slow + signal − 1` |

## Volatility & Bands {#volatility-bands}

Indicators that measure dispersion / range and those that draw an envelope
around price.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`Atr`](/Indicators/Indicator-Atr) | Wilder-smoothed True Range; per-bar absolute volatility. | `Candle` | `f64` | `[0, ∞)` (price scale) | `period = 14` (Python) | `period` |
| [`BollingerBands`](/Indicators/Indicator-BollingerBands) | SMA middle band with `±multiplier × population_stddev` bands. | `f64` | `(upper, middle, lower, stddev)` | unbounded (price scale) | `(period=20, multiplier=2.0)` (Python) | `period` |
| [`Keltner`](/Indicators/Indicator-Keltner) | EMA middle band with `±multiplier × ATR` bands. | `Candle` | `(upper, middle, lower)` | unbounded (price scale) | `(ema_period=20, atr_period=10, multiplier=2.0)` (Python) | `max(ema_period, atr_period)` |
| [`Donchian`](/Indicators/Indicator-Donchian) | Highest high and lowest low over `period` bars. | `Candle` | `(upper, middle, lower)` | unbounded (price scale) | `period = 20` (Python) | `period` |
| [`Natr`](/Indicators/Indicator-Natr) | `100·ATR/close`; ATR as a percentage. | `Candle` | `f64` | `[0, ∞)` (percent) | `period = 14` (Python) | `period` |
| [`StdDev`](/Indicators/Indicator-StdDev) | Rolling population standard deviation of price. | `f64` | `f64` | `[0, ∞)` (price scale) | `period = 20` (Python) | `period` |
| [`UlcerIndex`](/Indicators/Indicator-UlcerIndex) | RMS of trailing-high drawdowns; downside-only risk. | `f64` | `f64` | `[0, ∞)` (percent) | `period = 14` (Python) | `2·period − 1` |
| [`HistoricalVolatility`](/Indicators/Indicator-HistoricalVolatility) | Annualised sample stddev of log returns. | `f64` | `f64` | `[0, ∞)` (annualised percent) | `(period=20, trading_periods=252)` (Python) | `period + 1` |
| [`BollingerBandwidth`](/Indicators/Indicator-BollingerBandwidth) | `(upper − lower) / middle` of the Bollinger Bands. | `f64` | `f64` | `[0, ∞)` | `(period=20, multiplier=2.0)` (Python) | `period` |
| [`PercentB`](/Indicators/Indicator-PercentB) | `(price − lower) / (upper − lower)`; price position in the bands. | `f64` | `f64` | unbounded (`0`–`1` inside) | `(period=20, multiplier=2.0)` (Python) | `period` |
| [`TrueRange`](/Indicators/Indicator-TrueRange) | `max(H−L, \|H−prevC\|, \|L−prevC\|)`; raw single-bar volatility. | `Candle` | `f64` | `[0, ∞)` (price scale) | (no parameters) | `1` |
| [`ChaikinVolatility`](/Indicators/Indicator-ChaikinVolatility) | Rate of change of an EMA-smoothed high-low spread. | `Candle` | `f64` | unbounded around zero (percent) | `(ema_period=10, roc_period=10)` (Python) | `ema_period + roc_period` |
| [`DetrendedStdDev`](/Indicators/Indicator-DetrendedStdDev) | Standard deviation of OLS residuals — noise around the trend. | `f64` | `f64` | `[0, ∞)` (price scale) | `period` | `period` |
| [`RVIVolatility`](/Indicators/Indicator-RviVolatility) | RSI-shaped volatility *direction* gauge built on rolling stddev. | `f64` | `f64` | `[0, 100]` | `period = 10` (Python) | `2·period − 1` |
| [`ParkinsonVolatility`](/Indicators/Indicator-ParkinsonVolatility) | High-low realised vol; ~5× more efficient than C2C stddev. | `Candle` | `f64` | `[0, ∞)` (annualised percent) | `(period=20, trading_periods=252)` (Python) | `period` |
| [`GarmanKlassVolatility`](/Indicators/Indicator-GarmanKlassVolatility) | OHLC realised vol; ~7.4× efficient, biased under drift. | `Candle` | `f64` | `[0, ∞)` (annualised percent) | `(period=20, trading_periods=252)` (Python) | `period` |
| [`RogersSatchellVolatility`](/Indicators/Indicator-RogersSatchellVolatility) | Drift-free OHLC realised vol; exact under arbitrary Brownian drift. | `Candle` | `f64` | `[0, ∞)` (annualised percent) | `(period=20, trading_periods=252)` (Python) | `period` |
| [`YangZhangVolatility`](/Indicators/Indicator-YangZhangVolatility) | Drift- and gap-robust OHLC blend of overnight, open-close and Rogers-Satchell. | `Candle` | `f64` | `[0, ∞)` (annualised percent) | `(period=20, trading_periods=252)` (Python) | `period + 1` |
| [`JumpIndicator`](/Indicators/Indicator-JumpIndicator) | Return-outlier flag vs trailing volatility (deviation from the mean). | `f64` | `f64` | `{−1, 0, 1}` | `(period, threshold)` | `period + 2` |
| [`RegimeLabel`](/Indicators/Indicator-RegimeLabel) | Volatility-quantile regime: `−1` calm / `0` normal / `+1` stressed. | `f64` | `f64` | `{−1, 0, 1}` | `(vol_period, lookback)` | `vol_period + lookback` |
| [`BipowerVariation`](/Indicators/Indicator-BipowerVariation) | Realized Bipower Variation — a jump-robust estimator of integrated variance built from products of *adjacent* absolute log returns instead of squares. | `f64` | `f64` | `[0, ∞)` (variance scale) | `(period = 20)` (Python) | `period + 1` |
| [`EwmaVolatility`](/Indicators/Indicator-EwmaVolatility) | EWMA Volatility — the RiskMetrics exponentially-weighted volatility of log returns, reacting instantly to a shock and forgetting it at rate `λ`. | `f64` | `f64` | `[0, ∞)` (per-period volatility of log returns) | `(lambda = 0.94)` (Python) | `2` |
| [`Garch11`](/Indicators/Indicator-Garch11) | GARCH(1,1) conditional volatility — the EWMA recursion plus a constant `ω` that anchors the estimate to a finite, mean-reverting long-run variance. | `f64` | `f64` | `(0, ∞)` (strictly positive per-period volatility) | `(omega = 0.000002, alpha = 0.1, beta = 0.88)` (Python) | `2` |
| [`VolatilityCone`](/Indicators/Indicator-VolatilityCone) | Volatility Cone — where the current realized volatility sits inside its own historical envelope (min / median / max / percentile) over a lookback window. | `Candle` | `VolatilityConeOutput` | `current/min/median/max` in `[0, ∞)`; `percentile` in `[0, 100]` | `(window = 20, lookback = 60)` (Python) | `window + lookback` |
| [`VolatilityOfVolatility`](/Indicators/Indicator-VolatilityOfVolatility) | Volatility of Volatility — the standard deviation of a rolling realized- volatility series; how unstable the volatility regime itself is. | `f64` | `f64` | `[0, ∞)` | `(vol_window = 20, vov_window = 20)` (Python) | `vol_window + vov_window` |
| [`VolatilityRatio`](/Indicators/Indicator-VolatilityRatio) | Schwager's Volatility Ratio — today's true range divided by the EMA of the prior true ranges; a reading above `2.0` marks a wide-ranging day. | `Candle` | `f64` | `[0, ∞)` (1.0 = today's range equals its typical level) | `(period = 14)` (Python) | `period + 2` |

## Bands & Channels {#bands-channels}

Price-envelope overlays beyond the volatility-housed Bollinger / Keltner /
Donchian trio. Eleven additional bands organised by what *drives* their
width: fixed percent, ATR, range, regression-residual stddev, fractal
swings, or volume-weighted stddev.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`MaEnvelope`](/Indicators/Indicator-MaEnvelope) | SMA centerline with fixed-percent envelope. | `f64` | `(upper, middle, lower)` | unbounded (price scale) | `(period=20, percent=0.025)` (Python) | `period` |
| [`AccelerationBands`](/Indicators/Indicator-AccelerationBands) | Price Headley's momentum-biased bands; width scales with `(H − L) / (H + L)`. | `Candle` | `(upper, middle, lower)` | unbounded (price scale) | `(period=20, factor=4.0)` (Python) | `period` |
| [`StarcBands`](/Indicators/Indicator-StarcBands) | Stoller Average Range Channel — `SMA(close) ± k·ATR`. | `Candle` | `(upper, middle, lower)` | unbounded (price scale) | `(sma_period=6, atr_period=15, multiplier=2.0)` (Python) | `max(sma_period, atr_period)` |
| [`AtrBands`](/Indicators/Indicator-AtrBands) | Close-anchored envelope `close ± k·ATR`; stop/target bracket. | `Candle` | `(upper, middle, lower)` | unbounded (price scale) | `(period=14, multiplier=3.0)` (Python) | `period` |
| [`HurstChannel`](/Indicators/Indicator-HurstChannel) | SMA centerline wrapped by the rolling high-low range. | `Candle` | `(upper, middle, lower)` | unbounded (price scale) | `(period=10, multiplier=0.5)` (Python) | `period` |
| [`LinRegChannel`](/Indicators/Indicator-LinRegChannel) | OLS endpoint `± k · σ` of regression residuals. | `f64` | `(upper, middle, lower)` | unbounded (price scale) | `(period=20, multiplier=2.0)` (Python) | `period` |
| [`StandardErrorBands`](/Indicators/Indicator-StandardErrorBands) | OLS endpoint `± k · stderr` (`n − 2` denominator). | `f64` | `(upper, middle, lower)` | unbounded (price scale) | `(period=21, multiplier=2.0)` (Python) | `period` |
| [`DoubleBollinger`](/Indicators/Indicator-DoubleBollinger) | Two concentric Bollinger envelopes (`±k_inner·σ`, `±k_outer·σ`). | `f64` | 5 bands | unbounded (price scale) | `(period=20, k_inner=1.0, k_outer=2.0)` (Python) | `period` |
| [`TtmSqueeze`](/Indicators/Indicator-TtmSqueeze) | BB-inside-KC squeeze flag + detrended-close momentum (LinReg). | `Candle` | `(squeeze, momentum)` | `squeeze ∈ {0,1}`; `momentum` unbounded | `(period=20, bb_mult=2.0, kc_mult=1.5)` (Python) | `2·period − 1` |
| [`FractalChaosBands`](/Indicators/Indicator-FractalChaosBands) | Step-function envelope of the latest Bill Williams 5-bar fractals. | `Candle` | `(upper, lower)` | unbounded (price scale) | `k = 2` (Python) | `2k + 1` plus first fractal of each kind |
| [`VwapStdDevBands`](/Indicators/Indicator-VwapStdDevBands) | Cumulative VWAP `± k·σ` (volume-weighted standard deviation). | `Candle` | `(upper, middle, lower, stddev)` | unbounded (price scale) | `multiplier = 2.0` (Python) | `1` |
| [`BomarBands`](/Indicators/Indicator-BomarBands) | Adaptive percentage bands around a moving average, sized so that a fixed `coverage` fraction of recent closes falls inside them. | `f64` | `BomarBandsOutput { upper, middle, lower }` | unbounded; `lower ≤ middle ≤ upper` | `period = 20`, `coverage = 0.85` | `period` (exact — first emission on bar `period`) |
| [`MedianChannel`](/Indicators/Indicator-MedianChannel) | A robust analogue of Bollinger Bands: centre on the rolling median, size by the median absolute deviation (MAD). | `f64` | `MedianChannelOutput { upper, middle, lower }` | unbounded; `lower ≤ middle ≤ upper` | `period = 20`, `multiplier = 2.0` | `period` (exact — first emission on bar `period`) |
| [`ProjectionBands`](/Indicators/Indicator-ProjectionBands) | Mel Widner's forward-projected high/low envelope: fit a separate regression to the highs and to the lows, slide every bar forward along its slope, and take the running max / min. | `Candle` | `ProjectionBandsOutput { upper, middle, lower }` | unbounded; `lower ≤ middle ≤ upper` | `period = 14` | `period` (exact — first emission on bar `period`) |
| [`ProjectionOscillator`](/Indicators/Indicator-ProjectionOscillator) | Mel Widner's companion to the projection bands: where the close sits inside the `[lower, upper]` projection envelope, scaled to `0..100`. | `Candle` | `f64` | `0..100` (≈) — `0` on the lower band, `100` on the upper, `50` at the midline | `period = 14` | `period` (exact — first emission on bar `period`) |
| [`QuartileBands`](/Indicators/Indicator-QuartileBands) | A non-parametric envelope drawn at the rolling 25th / 50th / 75th percentiles — order statistics instead of mean ± sigma. | `f64` | `QuartileBandsOutput { upper, middle, lower }` | unbounded; `lower ≤ middle ≤ upper` | `period = 20` | `period` (exact — first emission on bar `period`) |

## Trailing Stops

ATR-driven stop-loss trackers: per-bar levels that follow a trend and flip
when price closes through them.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`Psar`](/Indicators/Indicator-Psar) | Wilder's Parabolic Stop-and-Reverse; flips sides on a crossing. | `Candle` | `f64` | unbounded (price scale) | `(af_start=0.02, af_step=0.02, af_max=0.20)` (Python) | `2` |
| [`SuperTrend`](/Indicators/Indicator-SuperTrend) | ATR-banded trailing stop with explicit flip logic. | `Candle` | `(value, direction)` | `value` price scale; `direction` `±1` | `(atr_period=10, multiplier=3.0)` (Python) | `atr_period` |
| [`ChandelierExit`](/Indicators/Indicator-ChandelierExit) | `highest_high − k·ATR` (long) and `lowest_low + k·ATR` (short). | `Candle` | `(long_stop, short_stop)` | unbounded (price scale) | `(period=22, multiplier=3.0)` (Python) | `period` |
| [`ChandeKrollStop`](/Indicators/Indicator-ChandeKrollStop) | Two-stage ATR stop: extreme-based, then smoothed. | `Candle` | `(stop_long, stop_short)` | unbounded (price scale) | `(atr_period=10, atr_multiplier=1.0, stop_period=9)` (Python) | `atr_period + stop_period − 1` |
| [`AtrTrailingStop`](/Indicators/Indicator-AtrTrailingStop) | A single line trailing the close by `k·ATR`, ratcheting. | `Candle` | `f64` | unbounded (price scale) | `(atr_period=14, multiplier=3.0)` (Python) | `atr_period` |
| [`HiLoActivator`](/Indicators/Indicator-HiLoActivator) | SMA(high) / SMA(low) state-machine trail (Crabel-style). | `Candle` | `f64` | unbounded (price scale) | `period = 3` (Python) | `period + 1` |
| [`VoltyStop`](/Indicators/Indicator-VoltyStop) | Kase's extreme-close-anchored ATR trail (no give-back on pullbacks). | `Candle` | `f64` | unbounded (price scale) | `(atr_period=14, multiplier=2.0)` | `atr_period` |
| [`YoyoExit`](/Indicators/Indicator-YoyoExit) | Long-only ATR trail with passive re-entry trigger above the trail. | `Candle` | `f64` | unbounded (price scale) | `(atr_period=14, multiplier=2.0)` | `atr_period` |
| [`DonchianStop`](/Indicators/Indicator-DonchianStop) | Turtle exit channel: lowest low / highest high over `period`. | `Candle` | `(stop_long, stop_short)` | unbounded (price scale) | `period = 10` | `period` |
| [`PercentageTrailingStop`](/Indicators/Indicator-PercentageTrailingStop) | Fixed-percentage flip-on-close-through trail. | `f64` | `f64` | unbounded (price scale) | `percent = 5.0` | `1` |
| [`StepTrailingStop`](/Indicators/Indicator-StepTrailingStop) | Grid-snapped trail; ratchets in discrete `step_size` increments. | `f64` | `f64` | unbounded (price scale, snapped) | `step_size = 1.0` | `1` |
| [`RenkoTrailingStop`](/Indicators/Indicator-RenkoTrailingStop) | Renko-brick-anchored trail; anchor moves only after full-brick advance. | `f64` | `f64` | unbounded (price scale) | `block_size = 1.0` | `1` |
| [`SarExt`](/Indicators/Indicator-SarExt) | Extended Parabolic SAR: start value, reversal offset, separate long/short acceleration, signed output. | `Candle` | `f64` (signed) | price scale; sign = direction | Wilder defaults `(0.02, 0.02, 0.20)` both ways | `2` |
| [`AtrRatchet`](/Indicators/Indicator-AtrRatchet) | Perry Kaufman's time-based volatility stop — it tightens by a fixed fraction of ATR **every bar**, so a stalled trade is squeezed out even in a flat market. | `Candle` | `AtrRatchetOutput { value, direction }` | `value` in price units; `direction` ∈ {−1, +1} | `(atr_period = 14, start_mult = 4.0, increment = 0.1)` | `atr_period` |
| [`ElderSafeZone`](/Indicators/Indicator-ElderSafeZone) | Alexander Elder's trailing stop placed a multiple of the **average market noise** away from price — wide enough to survive normal pullbacks, tight enough to exit a real reversal. | `Candle` | `ElderSafeZoneOutput { value, direction }` | `value` in price units; `direction` ∈ {−1, +1} | `(period = 14, coeff = 2.0)` | `period + 1` |
| [`KaseDevStop`](/Indicators/Indicator-KaseDevStop) | Cynthia Kase's volatility trailing stop, built on the **standard deviation of the two-bar true range** — it ratchets in the trend's favour and flips on a close through the line. | `Candle` | `KaseDevStopOutput { value, direction }` | `value` in price units; `direction` ∈ {−1, +1} | `(period = 30, dev = 1.0)` | `period + 1` |
| [`ModifiedMaStop`](/Indicators/Indicator-ModifiedMaStop) | A trailing stop riding the Modified Moving Average (SMMA / Wilder's RMA), ratcheted so it only moves in the trend's favour and flips on a decisive cross. | `Candle` | `ModifiedMaStopOutput { value, direction }` | `value` in price units; `direction` ∈ {−1, +1} | `(period = 14)` (Python) | `period` |
| [`Nrtr`](/Indicators/Indicator-Nrtr) | Nick Rypock Trailing Reverse — a scale-free **percentage** trailing-reverse stop that follows the trend extreme and flips when price retraces by a fixed percentage. | `Candle` | `NrtrOutput { value, direction }` | `value` in price units; `direction` ∈ {−1, +1} | `(pct = 2.0)` (Python) | `1` |
| [`TimeBasedStop`](/Indicators/Indicator-TimeBasedStop) | A holding-period timer — it ignores price entirely and fires after a fixed number of bars, reporting the fraction of the window elapsed. | `Candle` | `f64` | `[0, 1]` (`1.0` = stop fired) | `(max_bars = 10)` (Python) | `1` |

## Volume

Price moves weighted or confirmed by traded volume. All take `Candle` input.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`Obv`](/Indicators/Indicator-Obv) | On-Balance Volume: cumulative signed volume. | `Candle` | `f64` | unbounded (drifts with volume) | (no parameters) | `1` |
| [`Vwap`](/Indicators/Indicator-Vwap) (cumulative + [rolling](/Indicators/Indicator-Vwap#rollingvwap-finite-window)) | Cumulative volume-weighted average price from the stream start; a sibling `RollingVwap(period)` is exposed for a finite window. | `Candle` | `f64` | unbounded (price scale) | (no parameters) | `1` (cumulative); `period` (rolling) |
| [`Adl`](/Indicators/Indicator-Adl) | Accumulation/Distribution Line; cumulative range-weighted volume. | `Candle` | `f64` | unbounded (drifts with volume) | (no parameters) | `1` |
| [`VolumePriceTrend`](/Indicators/Indicator-VolumePriceTrend) | Cumulative `volume · ROC`; volume weighted by percentage move. | `Candle` | `f64` | unbounded (drifts with volume) | (no parameters) | `1` |
| [`ChaikinMoneyFlow`](/Indicators/Indicator-ChaikinMoneyFlow) | Summed money-flow volume over summed volume across `period` bars. | `Candle` | `f64` | `[−1, +1]` | `period = 20` (Python) | `period` |
| [`ChaikinOscillator`](/Indicators/Indicator-ChaikinOscillator) | `EMA(ADL, fast) − EMA(ADL, slow)`; the MACD of the ADL. | `Candle` | `f64` | unbounded around zero | `(fast=3, slow=10)` (Python) | `slow` |
| [`ForceIndex`](/Indicators/Indicator-ForceIndex) | `EMA((close − prev_close) · volume, period)`. | `Candle` | `f64` | unbounded around zero | `period = 13` (Python) | `period + 1` |
| [`EaseOfMovement`](/Indicators/Indicator-EaseOfMovement) | `SMA` of distance travelled per unit of volume. | `Candle` | `f64` | unbounded around zero | `(period=14, divisor=1e8)` (Python) | `period + 1` |
| [`RollingVwap`](/Indicators/Indicator-RollingVwap) | VWAP over a finite rolling window (vs the cumulative `Vwap`). | `Candle` | `f64` | unbounded (price scale) | `period` | `period` |
| [`AnchoredVwap`](/Indicators/Indicator-AnchoredVwap) | Cumulative VWAP from a user-set anchor bar (event-anchored fair price). | `Candle` | `f64` | unbounded (price scale) | (set anchor via `set_anchor()`) | `1` post-anchor |
| [`AdOscillator`](/Indicators/Indicator-AdOscillator) | Williams A/D Oscillator — the volume-less Williams A/D line minus its 13-bar SMA. | `Candle` | `f64` | unbounded, zero-centred | (no parameters) | `14` |
| [`Kvo`](/Indicators/Indicator-Kvo) | Klinger Volume Oscillator — EMA(fast) − EMA(slow) of the H+L+C-trend volume force. | `Candle` | `f64` | unbounded around zero | `(34, 55)` | `slow + 1` |
| [`VolumeOscillator`](/Indicators/Indicator-VolumeOscillator) | `100·(SMA(vol,fast) − SMA(vol,slow))/SMA(vol,slow)`. | `Candle` | `f64` | unbounded above `−100` | `(fast=14, slow=28)` | `slow` |
| [`Vzo`](/Indicators/Indicator-Vzo) | Volume Zone Oscillator — `100·EMA(signed vol)/EMA(\|vol\|)`. | `Candle` | `f64` | `[−100, +100]` | `period = 14` | `period + 1` |
| [`Tsv`](/Indicators/Indicator-Tsv) | Time Segmented Volume — rolling sum of `(close-change · volume)`. | `Candle` | `f64` | unbounded around zero | `period = 18` | `period + 1` |
| [`Nvi`](/Indicators/Indicator-Nvi) | Negative Volume Index — cumulative; updates only on volume contraction. | `Candle` | `f64` | unbounded (anchored at 1000) | `baseline = 1000` (optional) | `1` |
| [`Pvi`](/Indicators/Indicator-Pvi) | Positive Volume Index — mirror of NVI; updates only on volume expansion. | `Candle` | `f64` | unbounded (anchored at 1000) | `baseline = 1000` (optional) | `1` |
| [`DemandIndex`](/Indicators/Indicator-DemandIndex) | Sibbet's Demand Index — volume-weighted buying-vs-selling pressure, EMA-smoothed (TradeStation form). | `Candle` | `f64` | `[-100, +100]` | `period = 20` | `period + 1` |
| [`MarketFacilitationIndex`](/Indicators/Indicator-MarketFacilitationIndex) | Williams' `(high − low) / volume` per-bar facilitation. | `Candle` | `f64` | `[0, ∞)` | (no parameters) | `1` |
| [`BetterVolume`](/Indicators/Indicator-BetterVolume) | Better Volume bar classifier (emini-watch) — tags climax-up/down, high-volume churn, climax-churn and low-volume bars from volume and volume·range over the window. | `Candle` | `f64` | category code `{0, 1, 2, ±3, 4}` | `(period = 14)` (Python) | `period` |
| [`IntradayIntensity`](/Indicators/Indicator-IntradayIntensity) | David Bostian's Intraday Intensity Index — a cumulative line weighting each bar's volume by where the close sits inside its range. | `Candle` | `f64` | `(−∞, +∞)` (a cumulative line; only slope/divergence matters) | (no parameters) | `1` |
| [`TradeVolumeIndex`](/Indicators/Indicator-TradeVolumeIndex) | Cumulative volume signed by a **minimum-tick** rule — adds volume on up-ticks, subtracts on down-ticks, and holds direction through sub-tick churn. | `Candle` | `f64` | `(−∞, +∞)` (a cumulative line; only slope/divergence matters) | `(min_tick = 0.5)` (Python) | `2` |
| [`TwiggsMoneyFlow`](/Indicators/Indicator-TwiggsMoneyFlow) | Colin Twiggs' refinement of Chaikin Money Flow — true-range boundaries and Wilder exponential smoothing make a faster, gap-aware `[−1, +1]` money-flow oscillator. | `Candle` | `f64` | `≈ [−1, +1]` (positive = buying pressure) | `(period = 21)` (Python) | `period + 1` |
| [`VolumeRsi`](/Indicators/Indicator-VolumeRsi) | Wilder's RSI applied to the volume stream instead of price — a `[0, 100]` oscillator of expanding versus contracting participation. | `Candle` | `f64` | `[0, 100]` (50 = balanced volume changes) | `(period = 14)` (Python) | `period + 1` |
| [`VolumeWeightedMacd`](/Indicators/Indicator-VolumeWeightedMacd) | MACD built on volume-weighted moving averages — heavy-volume bars dominate the trend estimate, so crossovers reflect where real participation occurred. | `Candle` | `VolumeWeightedMacdOutput { macd, signal, histogram }` | `(−∞, +∞)` for each field | `(fast = 12, slow = 26, signal = 9)` | `slow + signal − 1` |
| [`Wad`](/Indicators/Indicator-Wad) | Larry Williams' Accumulation/Distribution — a cumulative, **volume-free** line that adds true-low accumulation on up-closes and true-high distribution on down-closes. | `Candle` | `f64` | `(−∞, +∞)` (a cumulative line; only slope/divergence matters) | (no parameters) | `2` |

## Price Statistics

Per-bar price transforms and rolling least-squares regressions.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`TypicalPrice`](/Indicators/Indicator-TypicalPrice) | `(high + low + close) / 3`. | `Candle` | `f64` | unbounded (price scale) | (no parameters) | `1` |
| [`MedianPrice`](/Indicators/Indicator-MedianPrice) | `(high + low) / 2`. | `Candle` | `f64` | unbounded (price scale) | (no parameters) | `1` |
| [`WeightedClose`](/Indicators/Indicator-WeightedClose) | `(high + low + 2·close) / 4`. | `Candle` | `f64` | unbounded (price scale) | (no parameters) | `1` |
| [`LinearRegression`](/Indicators/Indicator-LinearRegression) | Endpoint of the rolling least-squares line. | `f64` | `f64` | unbounded (price scale) | `period = 14` (Python) | `period` |
| [`LinRegSlope`](/Indicators/Indicator-LinRegSlope) | Slope of the rolling least-squares line. | `f64` | `f64` | unbounded around zero | `period = 14` (Python) | `period` |
| [`ZScore`](/Indicators/Indicator-ZScore) | `(price − SMA(n)) / population_stddev(n)`. | `f64` | `f64` | unbounded around zero | `period = 20` (Python) | `period` |
| [`LinRegAngle`](/Indicators/Indicator-LinRegAngle) | The rolling regression slope as a degree angle. | `f64` | `f64` | `(−90°, +90°)` | `period = 14` (Python) | `period` |
| [`Variance`](/Indicators/Indicator-Variance) | Rolling population variance (second central moment). | `f64` | `f64` | `[0, ∞)` | `period` | `period` |
| [`CoefficientOfVariation`](/Indicators/Indicator-CoefficientOfVariation) | `StdDev / Mean` — dimensionless dispersion. | `f64` | `f64` | `[0, ∞)` | `period` | `period` |
| [`Skewness`](/Indicators/Indicator-Skewness) | Rolling Pearson skewness (third standardised moment). | `f64` | `f64` | unbounded | `period` | `period` |
| [`Kurtosis`](/Indicators/Indicator-Kurtosis) | Rolling excess kurtosis (fourth standardised moment − 3). | `f64` | `f64` | `[-2, ∞)` | `period` | `period` |
| [`StandardError`](/Indicators/Indicator-StandardError) | Standard error of the rolling OLS line; trend-detrended volatility. | `f64` | `f64` | `[0, ∞)` | `period` | `period` |
| [`RSquared`](/Indicators/Indicator-RSquared) | R² of the rolling OLS fit; fraction of variance explained. | `f64` | `f64` | `[0, 1]` | `period` | `period` |
| [`MedianAbsoluteDeviation`](/Indicators/Indicator-MedianAbsoluteDeviation) | Robust dispersion: `median(\|x − median\|)`. | `f64` | `f64` | `[0, ∞)` | `period` | `period` |
| [`Autocorrelation`](/Indicators/Indicator-Autocorrelation) | Rolling lag-`k` Pearson autocorrelation. | `f64` | `f64` | `[-1, +1]` | `(period, lag)` | `period` |
| [`HurstExponent`](/Indicators/Indicator-HurstExponent) | Rescaled-range (R/S) Hurst exponent estimate. | `f64` | `f64` | typically `(0, 1)` | `(period, chunks)` | `period` |
| [`PearsonCorrelation`](/Indicators/Indicator-PearsonCorrelation) | Rolling Pearson correlation of two synchronised series. | `(f64, f64)` | `f64` | `[-1, +1]` | `period` | `period` |
| [`Beta`](/Indicators/Indicator-Beta) | Rolling OLS sensitivity of asset to benchmark. | `(f64, f64)` | `f64` | unbounded | `period` | `period` |
| [`PairwiseBeta`](/Indicators/Indicator-PairwiseBeta) | Rolling OLS slope of one asset's log-returns on another's. | `(f64, f64)` | `f64` | unbounded | `period` | `period + 1` |
| [`PairSpreadZScore`](/Indicators/Indicator-PairSpreadZScore) | Z-score of the log-spread `ln(a) − β·ln(b)` of a pair. | `(f64, f64)` | `f64` | unbounded | `(beta_period, z_period)` | `beta_period + z_period − 1` |
| [`LeadLagCrossCorrelation`](/Indicators/Indicator-LeadLagCrossCorrelation) | Offset that maximises `\|corr(a[t], b[t+k])\|` — which asset leads. | `(f64, f64)` | `{lag, correlation}` | `lag ∈ [−max_lag, max_lag]` | `(window, max_lag)` | `window + 2·max_lag` |
| [`Cointegration`](/Indicators/Indicator-Cointegration) | Engle–Granger hedge ratio + ADF stationarity test on the spread. | `(f64, f64)` | `{hedge_ratio, spread, adf_stat}` | `adf_stat` unbounded | `(period, adf_lags)` | `period` |
| [`RelativeStrengthAB`](/Indicators/Indicator-RelativeStrengthAB) | Ratio line `a / b` with its moving average and RSI. | `(f64, f64)` | `{ratio, ratio_ma, ratio_rsi}` | `ratio_rsi ∈ [0, 100]` | `(ma_period, rsi_period)` | `max(ma_period, rsi_period + 1)` |
| [`SpearmanCorrelation`](/Indicators/Indicator-SpearmanCorrelation) | Rolling rank correlation; monotone-relationship robust. | `(f64, f64)` | `f64` | `[-1, +1]` | `period` | `period` |
| [`AvgPrice`](/Indicators/Indicator-AvgPrice) | Average Price; `(open + high + low + close) / 4`. | `Candle` | `f64` | price scale | none | `1` |
| [`MidPrice`](/Indicators/Indicator-MidPrice) | `(highest high + lowest low) / 2` over `period` candles. | `Candle` | `f64` | price scale | `period` required | `period` |
| [`MidPoint`](/Indicators/Indicator-MidPoint) | `(highest + lowest) / 2` of a scalar series over `period`. | `f64` | `f64` | price scale | `period` required | `period` |
| [`LinRegIntercept`](/Indicators/Indicator-LinRegIntercept) | Intercept `a` of the rolling OLS fit `y = a + b·x` (value at `x = 0`). | `f64` | `f64` | price scale | `period >= 2` | `period` |
| [`Tsf`](/Indicators/Indicator-Tsf) | Time Series Forecast; OLS line projected one bar ahead (`a + b·period`). | `f64` | `f64` | price scale | `period >= 2` | `period` |
| [`LogReturn`](/Indicators/Indicator-LogReturn) | Logarithmic return over a fixed lag, `ln(p_t / p_{t−period})`. | `f64` | `f64` | unbounded | `period` | `period + 1` |
| [`RealizedVolatility`](/Indicators/Indicator-RealizedVolatility) | `√(Σ r²)` raw quadratic variation over `period` returns. | `f64` | `f64` | `[0, ∞)` | `period` | `period + 1` |
| [`RollingQuantile`](/Indicators/Indicator-RollingQuantile) | Interpolated `q`-th quantile over `period` values (type-7). | `f64` | `f64` | within window | `(period, quantile)` | `period` |
| [`RollingIqr`](/Indicators/Indicator-RollingIqr) | Interquartile range `Q3 − Q1`; robust dispersion. | `f64` | `f64` | `[0, ∞)` | `period` | `period` |
| [`RollingPercentileRank`](/Indicators/Indicator-RollingPercentileRank) | Percentile rank of the latest value within its window. | `f64` | `f64` | `[0, 100]` | `period` | `period` |
| [`SpreadAr1Coefficient`](/Indicators/Indicator-SpreadAr1Coefficient) | AR(1) coefficient `ρ` of the spread `a − b` (cointegration strength). | `(f64, f64)` | `f64` | `~[0, 1]` if stationary | `period >= 3` | `period` |
| [`CloseVsOpen`](/Indicators/Indicator-CloseVsOpen) | Signed body as a fraction of open, `(close − open)/open`. | `Candle` | `f64` | unbounded | (no parameters) | `1` |
| [`BodySizePct`](/Indicators/Indicator-BodySizePct) | Absolute body as a fraction of the bar range. | `Candle` | `f64` | `[0, 1]` | (no parameters) | `1` |
| [`WickRatio`](/Indicators/Indicator-WickRatio) | Signed upper-vs-lower shadow imbalance over the range. | `Candle` | `f64` | `[−1, 1]` | (no parameters) | `1` |
| [`HighLowRange`](/Indicators/Indicator-HighLowRange) | Bar range as a fraction of close (scale-free volatility). | `Candle` | `f64` | `[0, ∞)` | (no parameters) | `1` |
| [`OuHalfLife`](/Indicators/Indicator-OuHalfLife) | Ornstein–Uhlenbeck half-life of mean reversion of the spread `a − b`. | `(f64, f64)` | `f64` | `[0, ∞)`; `0` = no finite half-life | `period >= 3` | `period` |
| [`GrangerCausality`](/Indicators/Indicator-GrangerCausality) | Rolling F-statistic: does `b` help predict `a`? | `(f64, f64)` | `f64` | `[0, ∞)` | `(period, lag)` | `period` |
| [`KalmanHedgeRatio`](/Indicators/Indicator-KalmanHedgeRatio) | Dynamic hedge ratio between two series via an online Kalman filter. | `(f64, f64)` | `{hedge_ratio, intercept, spread}` | unbounded | `(delta, observation_var)` | `1` |
| [`VarianceRatio`](/Indicators/Indicator-VarianceRatio) | Lo–MacKinlay variance ratio of the spread `a − b`. | `(f64, f64)` | `f64` | `[0, ∞)`; `1` = random walk | `(period, q)` | `period` |
| [`RollingCorrelation`](/Indicators/Indicator-RollingCorrelation) | Rolling Pearson correlation of the two series' returns. | `(f64, f64)` | `f64` | `[-1, +1]` | `period` | `period + 1` |
| [`RollingCovariance`](/Indicators/Indicator-RollingCovariance) | Rolling covariance of the two series' returns. | `(f64, f64)` | `f64` | unbounded | `period` | `period + 1` |
| [`SpreadHurst`](/Indicators/Indicator-SpreadHurst) | Hurst exponent of the spread `a − b` (pairs regime detection). | `(f64, f64)` | `f64` | `~[0, 1]` | `period >= 8` | `period` |
| [`SpreadBollingerBands`](/Indicators/Indicator-SpreadBollingerBands) | Bollinger bands on the spread `a − b` of two series. | `(f64, f64)` | `{middle, upper, lower, percent_b}` | bands in spread units | `(period, num_std)` | `period` |
| [`BetaNeutralSpread`](/Indicators/Indicator-BetaNeutralSpread) | Rolling OLS residual of `a` on `b` — the beta-neutral spread. | `(f64, f64)` | `f64` | unbounded | `period` | `period` |
| [`DistanceSsd`](/Indicators/Indicator-DistanceSsd) | Gatev sum of squared deviations between two normalised series. | `(f64, f64)` | `f64` | `[0, ∞)` | `period` | `period` |
| [`JarqueBera`](/Indicators/Indicator-JarqueBera) | The Jarque-Bera statistic on a rolling window — a normality test that flags fat-tailed or skewed return regimes from skewness and excess kurtosis. | `f64` | `f64` | `[0, ∞)` (0 = perfectly normal sample) | `(period = 50)` (Python) | `period` |
| [`KendallTau`](/Indicators/Indicator-KendallTau) | Kendall's tau-b — a robust rank correlation between two series measured by the balance of concordant and discordant pairs, with a tie correction. | `(f64, f64)` | `f64` | `[−1, +1]` | `(period = 20)` (Python) | `period` |
| [`RollingMinMaxScaler`](/Indicators/Indicator-RollingMinMaxScaler) | The streaming `MinMaxScaler` — maps the current value onto `[0, 1]` against the min and max of the trailing window. | `f64` | `f64` | `[0, 1]` (0 = window low, 1 = window high) | `(period = 14)` (Python) | `period` |
| [`SampleEntropy`](/Indicators/Indicator-SampleEntropy) | Richman & Moorman's Sample Entropy (SampEn) — how *regular* a window is: the negative log probability that points similar for `m` steps stay similar at the next step. | `f64` | `f64` | `[0, ∞)` (low = regular/predictable, high = irregular) | `(period = 50, m = 2, r_factor = 0.2)` | `period` |
| [`ShannonEntropy`](/Indicators/Indicator-ShannonEntropy) | The Shannon information entropy (in bits) of a rolling window's binned distribution — a regime gauge for how spread-out and unpredictable recent prices are. | `f64` | `f64` | `[0, log2(bins)]` | `(period = 32, bins = 8)` (Python) | `period` |

## Ehlers / Cycle (DSP) {#ehlers-cycle-dsp}

John Ehlers' family of DSP cycle filters, phase-extraction tools, and
adaptive smoothers. All take `f64` price input.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`Mama`](/Indicators/Indicator-Mama) | MESA Adaptive MA — adaptive alpha from Hilbert phase. | `f64` | `(mama, fama)` | unbounded (price scale) | `(0.5, 0.05)` | ~30 |
| [`Fama`](/Indicators/Indicator-Fama) | Scalar wrapper exposing only MAMA's slow follower line. | `f64` | `f64` | unbounded (price scale) | `(0.5, 0.05)` | ~30 |
| [`FisherTransform`](/Indicators/Indicator-FisherTransform) | Ehlers: recursively smoothed min/max position `x`, then `0.5·ln((1+x)/(1-x)) + 0.5·prev`. | `f64` | `f64` | unbounded; mostly `[-2, +2]` | `period` | `period` |
| [`InverseFisherTransform`](/Indicators/Indicator-InverseFisherTransform) | `tanh(scale · input)`; bounded squash. | `f64` | `f64` | `[-1, +1]` | `scale` | `1` |
| [`SuperSmoother`](/Indicators/Indicator-SuperSmoother) | Ehlers' 2-pole Butterworth lowpass filter. | `f64` | `f64` | unbounded (price scale) | `period` | `1` |
| [`HilbertDominantCycle`](/Indicators/Indicator-HilbertDominantCycle) | Truncated-Hilbert phase-derived dominant cycle period. | `f64` | `f64` | `[6, 50]` once settled (first values can sit just below 6) | (no parameters) | ~50 |
| [`SineWave`](/Indicators/Indicator-SineWave) | `sin(phase)` from Hilbert phase; pair with `lead()` for cross. | `f64` | `f64` | `[-1, +1]` | (no parameters) | ~50 |
| [`Decycler`](/Indicators/Indicator-Decycler) | `price − HighPass(price)` — low-lag trend extractor. | `f64` | `f64` | unbounded (price scale) | `period` | `1` |
| [`DecyclerOscillator`](/Indicators/Indicator-DecyclerOscillator) | Difference of fast and slow `Decycler`s — MACD-shape. | `f64` | `f64` | unbounded around zero | `(fast, slow)` | `1` |
| [`RoofingFilter`](/Indicators/Indicator-RoofingFilter) | High-pass + SuperSmoother = cycle-band bandpass. | `f64` | `f64` | unbounded around zero | `(lp, hp)` (default `10, 48`) | `1` |
| [`CenterOfGravity`](/Indicators/Indicator-CenterOfGravity) | Linear-weighted price barycenter, near-zero-lag. | `f64` | `f64` | unbounded around zero | `period` | `period` |
| [`CyberneticCycle`](/Indicators/Indicator-CyberneticCycle) | 4-tap pre-smoother + 2nd-order high-pass cycle extractor. | `f64` | `f64` | unbounded around zero | `period` | `1` |
| [`AdaptiveCycle`](/Indicators/Indicator-AdaptiveCycle) | Half-period wrapper over `HilbertDominantCycle` for adaptive oscillators. | `f64` | `f64` | `[3, 25]` (integer) | (no parameters) | ~50 |
| [`EmpiricalModeDecomposition`](/Indicators/Indicator-EmpiricalModeDecomposition) | Ehlers: trend = SMA(bandpass, 2·period); peak/valley envelopes `fraction · avg(peaks/valleys, 50)`; regime classifier. | `f64` | `f64` (+ `upper`/`lower`) | unbounded around zero | `(period, fraction = 0.1)` | `max(2·period, 50)` |
| [`EhlersStochastic`](/Indicators/Indicator-EhlersStochastic) | Stochastic on Roofing-Filter output (`[-1, +1]` scale). | `f64` | `f64` | `[-1, +1]` | `period` | `period + ~50` |
| [`InstantaneousTrendline`](/Indicators/Indicator-InstantaneousTrendline) | Near-zero-lag tuned recurrence — fast trend line. | `f64` | `f64` | unbounded (price scale) | `period` | `1` |
| [`HtPhasor`](/Indicators/Indicator-HtPhasor) | Hilbert-transform in-phase / quadrature components of the analytic signal. | `f64` | `(inphase, quadrature)` | unbounded | none | `22` |
| [`HtDcPhase`](/Indicators/Indicator-HtDcPhase) | Hilbert-transform dominant-cycle phase, in degrees. | `f64` | `f64` | bounded phase band (deg) | none | `50` |
| [`HtTrendMode`](/Indicators/Indicator-HtTrendMode) | Ehlers' trend (`1`) vs cycle (`0`) classification. | `f64` | `f64` | `{0, 1}` | none | `50` |
| [`AdaptiveCci`](/Indicators/Indicator-AdaptiveCci) | Lambert's CCI with an efficiency-ratio-adaptive centre line — it leads in trends and stays calm in chop. | `Candle` | `f64` | unbounded around `0` (≈ `±100` bands) | `(period = 20)` (Python) | `period` |
| [`AdaptiveRsi`](/Indicators/Indicator-AdaptiveRsi) | Wilder's RSI whose up/down averaging adapts to trendiness via Kaufman's efficiency ratio — fast in clean moves, smooth through chop. | `f64` | `f64` | `[0, 100]` (50 = neutral) | `(period = 14)` (Python) | `period + 1` |
| [`AutocorrelationPeriodogram`](/Indicators/Indicator-AutocorrelationPeriodogram) | Ehlers' Autocorrelation Periodogram — estimates the market's **dominant cycle period** by correlating a roofing-filtered price with lagged copies of itself. | `f64` | `f64` | `[min_period, max_period]` | `(min_period = 10, max_period = 48)` | `max_period + 3` |
| [`BandpassFilter`](/Indicators/Indicator-BandpassFilter) | Ehlers' two-pole bandpass resonator — isolates the cyclic component around a target period, rejecting both trend and high-frequency noise. | `f64` | `f64` | zero-mean oscillator (price units) | `(period = 20, bandwidth = 0.3)` | `1` |
| [`CorrelationTrendIndicator`](/Indicators/Indicator-CorrelationTrendIndicator) | Ehlers' CTI — the Pearson correlation of price against a straight time ramp; `+1` is a clean uptrend, `−1` a clean downtrend, `0` no linear trend. | `f64` | `f64` | `[−1, +1]` | `(period = 20)` (Python) | `period` |
| [`EvenBetterSinewave`](/Indicators/Indicator-EvenBetterSinewave) | Ehlers' EBSW — a self-normalising cycle oscillator that swings cleanly in `[−1, +1]` regardless of price amplitude. | `f64` | `f64` | `[−1, +1]` | `(hp_period = 40, ssf_length = 10)` | `3` |
| [`HighpassFilter`](/Indicators/Indicator-HighpassFilter) | Ehlers' two-pole highpass filter — strips the low-frequency trend and leaves the cyclic content; the complement of the Decycler. | `f64` | `f64` | zero-mean (price units) | `(period = 48)` (Python) | `1` |
| [`Reflex`](/Indicators/Indicator-Reflex) | Ehlers' near-zero-lag cycle oscillator — averages how far the SuperSmoothed price deviates from the straight line across the lookback, then self-normalises. | `f64` | `f64` | self-normalised, roughly `[−3, +3]` | `(period = 20)` (Python) | `period + 1` |
| [`Trendflex`](/Indicators/Indicator-Trendflex) | Ehlers' trend-sensitive companion to Reflex — averages how far the SuperSmoothed price sits above/below its recent values, then self-normalises. | `f64` | `f64` | self-normalised, roughly `[−3, +3]` | `(period = 20)` (Python) | `period + 1` |
| [`UniversalOscillator`](/Indicators/Indicator-UniversalOscillator) | Ehlers' Universal Oscillator — whitens the price, SuperSmooths it, then AGC-normalises to a clean `[−1, +1]` cycle reading on any instrument. | `f64` | `f64` | `[−1, +1]` | `(period = 20)` (Python) | `3` |

## Pivots & S/R {#pivots-s-r}

Session-anchored pivot levels and swing detectors. Pivots take a single
(typically session-aggregated) candle and emit fixed S/R levels for the next
session; swing detectors run continuously and mark structural pivots.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`ClassicPivots`](/Indicators/Indicator-ClassicPivots) | Floor-trader pivots: `PP, R1-R3, S1-S3` from `(H+L+C)/3`. | `Candle` | 7 fields | unbounded (price scale) | (no parameters) | `1` |
| [`FibonacciPivots`](/Indicators/Indicator-FibonacciPivots) | Pivot + Fib-ratio R/S levels (`0.382 / 0.618 / 1.000 · range`). | `Candle` | 7 fields | unbounded (price scale) | (no parameters) | `1` |
| [`Camarilla`](/Indicators/Indicator-Camarilla) | Stott's close-anchored 4-tier `±(1.1 · range / {12,6,4,2})`. | `Candle` | 9 fields | unbounded (price scale) | (no parameters) | `1` |
| [`WoodiePivots`](/Indicators/Indicator-WoodiePivots) | Close-weighted pivot `(H+L+2C)/4` with 2-tier R/S. | `Candle` | 5 fields | unbounded (price scale) | (no parameters) | `1` |
| [`DemarkPivots`](/Indicators/Indicator-DemarkPivots) | Open-conditional 1-tier pivot (different formula per bar direction). | `Candle` | `(pp, r1, s1)` | unbounded (price scale) | (no parameters) | `1` |
| [`WilliamsFractals`](/Indicators/Indicator-WilliamsFractals) | Bill Williams' 5-bar swing-high / swing-low detector. | `Candle` | `(up, down: Option<f64>)` | unbounded (price scale) | (no parameters) | `5` |
| [`ZigZag`](/Indicators/Indicator-ZigZag) | Non-repainting percentage-threshold swing detector. | `Candle` | `(swing, direction)` | unbounded (price scale) | `threshold = 0.05` | `2` |
| [`AndrewsPitchfork`](/Indicators/Indicator-AndrewsPitchfork) | Alan Andrews' median-line tool — a central line through three auto-detected swing pivots, flanked by two parallels, projected to the current bar. | `Candle` | `AndrewsPitchforkOutput { median, upper, lower }` | price units; `upper >= lower` | `(strength = 2)` (Python) | `2·strength + 1` (then swing-dependent) |
| [`CentralPivotRange`](/Indicators/Indicator-CentralPivotRange) | The pivot point plus its two central lines — the width of the range forecasts a trending vs. | `Candle` | `CentralPivotRangeOutput { pivot, tc, bc }` | price units; `tc >= bc` | (no parameters) | `1` |
| [`MurreyMathLines`](/Indicators/Indicator-MurreyMathLines) | T. | `Candle` | `MurreyMathLinesOutput { mm0_8 … mm8_8 }` | price units; `mm0_8 <= … <= mm8_8` | `(period = 64)` (Python) | `period` |
| [`PivotReversal`](/Indicators/Indicator-PivotReversal) | A breakout signal off the most recent confirmed swing pivots — `+1` when price closes back above a swing high, `−1` when it closes below a swing low. | `Candle` | `f64` | `{−1, 0, +1}` | `(left = 2, right = 2)` (Python) | `left + right + 1` |
| [`VolumeWeightedSr`](/Indicators/Indicator-VolumeWeightedSr) | A support/resistance band whose edges are the volume-weighted average of recent lows and highs — levels gravitate to where trading actually happened. | `Candle` | `VolumeWeightedSrOutput { support, resistance }` | price units; `support <= resistance` | `(period = 20)` (Python) | `period` |

## DeMark

Tom DeMark's full setup / countdown / pivot family. All bar-direction-aware
oscillators, exhaustion detectors, and protective-stop levels.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`TdSetup`](/Indicators/Indicator-TdSetup) | 9-bar momentum-exhaustion setup count (signed). | `Candle` | `f64` | `[-target, +target]` | `(lookback=4, target=9)` | `lookback + 1` |
| [`TdSequential`](/Indicators/Indicator-TdSequential) | Setup + Countdown 13 — canonical DeMark exhaustion. | `Candle` | `(setup, countdown)` | signed | `(4, 9, 2, 13)` | `max(4, 2) + 1` |
| [`TdCountdown`](/Indicators/Indicator-TdCountdown) | Standalone Countdown 13 (auto-detects setup internally). | `Candle` | `f64` | `[-13, +13]` | `(4, 9, 2, 13)` | `max(4, 2) + 1` |
| [`TdCombo`](/Indicators/Indicator-TdCombo) | Stricter, faster countdown variant (3 strictness conditions). | `Candle` | `f64` | `[-13, +13]` | `(4, 9, 2, 13)` | `max(4, 2) + 1` |
| [`TdLines`](/Indicators/Indicator-TdLines) | TDST support/resistance — extremes of completed setups. | `Candle` | `(resistance, support)` | unbounded; NaN before first setup | `(4, 9)` | `lookback + 1` |
| [`TdDeMarker`](/Indicators/Indicator-TdDeMarker) | High/low-extension based 0-1 momentum oscillator. | `Candle` | `f64` | `[0, 1]` | `period = 14` | `period + 1` |
| [`TdRei`](/Indicators/Indicator-TdRei) | Range Expansion Index — conditionally-weighted short oscillator. | `Candle` | `f64` | `[-100, +100]` | `period = 5` | `period + 8` |
| [`TdPressure`](/Indicators/Indicator-TdPressure) | Volume-weighted DeMark pressure oscillator. | `Candle` | `f64` | `[-100, +100]` | `period = 5` | `period` |
| [`TdRangeProjection`](/Indicators/Indicator-TdRangeProjection) | Next-bar high/low projection from current bar OHLC. | `Candle` | `(high, low)` | unbounded (price scale) | (no parameters) | `1` |
| [`TdDifferential`](/Indicators/Indicator-TdDifferential) | 3-bar buying/selling-pressure reversal pattern (DeMark). | `Candle` | `f64` | `{-1, 0, +1}` | (no parameters) | `3` |
| [`TdOpen`](/Indicators/Indicator-TdOpen) | Gap-and-fade reversal signal (open outside prior range). | `Candle` | `f64` | `{-1, 0, +1}` | (no parameters) | `2` |
| [`TdRiskLevel`](/Indicators/Indicator-TdRiskLevel) | Protective-stop level from setup extreme + true range. | `Candle` | `(buy_risk, sell_risk)` | unbounded; NaN before first setup | `(4, 9)` | `lookback + 1` |
| [`TdCamouflage`](/Indicators/Indicator-TdCamouflage) | Tom DeMark's TD Camouflage — a one-bar reversal that looks weak (or strong) on the close but reveals hidden accumulation (or distribution) intrabar. | `Candle` | `f64` | `{−1, 0, +1}` | (no parameters) | `2` |
| [`TdClop`](/Indicators/Indicator-TdClop) | Tom DeMark's TD Clop — a two-bar open/close reversal: the bar opens beyond the whole prior body and closes back beyond it. | `Candle` | `f64` | `{−1, 0, +1}` | (no parameters) | `2` |
| [`TdClopwin`](/Indicators/Indicator-TdClopwin) | Tom DeMark's TD Clopwin — the inside-body cousin of TD Clop: the bar's open and close both sit inside the prior body, a compression bar whose direction hints at the next move. | `Candle` | `f64` | `{−1, 0, +1}` | (no parameters) | `2` |
| [`TdDWave`](/Indicators/Indicator-TdDWave) | Tom DeMark's TD D-Wave — an objective Elliott-style wave counter that labels the swing sequence `1–5` (impulse) then `A–C` (correction). | `Candle` | `f64` | `[1, 8]` (6/7/8 = corrective A/B/C) | `(strength = 2)` (Python) | `2·strength + 1` (then swing-dependent) |
| [`TdMovingAverage`](/Indicators/Indicator-TdMovingAverage) | Tom DeMark's TD Moving Averages — a fast (ST1) / slow (ST2) ribbon on the median price; their relationship defines the trend. | `Candle` | `TdMovingAverageOutput { st1, st2 }` | price units | `(period_st1 = 5, period_st2 = 13)` | `period_st2` |
| [`TdPropulsion`](/Indicators/Indicator-TdPropulsion) | Tom DeMark's TD Propulsion — a two-bar continuation thrust: open on the trend side of the prior close, then close beyond the prior bar's extreme. | `Candle` | `f64` | `{−1, 0, +1}` | (no parameters) | `2` |
| [`TdTrap`](/Indicators/Indicator-TdTrap) | Tom DeMark's TD Trap — an inside ("trap") bar followed by a close beyond its range fires a directional breakout signal. | `Candle` | `f64` | `{−1, 0, +1}` | (no parameters) | `3` |

## Ichimoku & Charts {#ichimoku-charts}

Japanese cloud charting and candle-smoothing transforms.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`Ichimoku`](/Indicators/Indicator-Ichimoku) | Five-line cloud system (Tenkan, Kijun, Senkou A/B, Chikou). | `Candle` | 5 `Option<f64>` fields | unbounded (price scale) | `(9, 26, 52, 26)` | `1`; row complete after `senkou_b + displacement - 1` (77 at defaults) |
| [`HeikinAshi`](/Indicators/Indicator-HeikinAshi) | "Average bar" candle-smoothing transform. | `Candle` | `(open, high, low, close)` | unbounded (price scale) | (no parameters) | `1` |
| [`CandleVolume`](/Indicators/Indicator-CandleVolume) | The candlestick analogue of Equivolume — each bar's signed body paired with a width proportional to its volume relative to the recent average. | `Candle` | `CandleVolumeOutput { body, width }` | `body` signed (price units); `width` ≥ 0 (1.0 = average) | `(period = 14)` (Python) | `period` |
| [`Equivolume`](/Indicators/Indicator-Equivolume) | Richard Arms' Equivolume chart as numbers — each bar is a box whose height is its price range and whose width is its volume relative to the recent average. | `Candle` | `EquivolumeOutput { height, width }` | `height` ≥ 0 (price units); `width` ≥ 0 (1.0 = average volume) | `(period = 14)` (Python) | `period` |
| [`HeikinAshiOscillator`](/Indicators/Indicator-HeikinAshiOscillator) | The Heikin-Ashi candle body (`ha_close − ha_open`), optionally EMA-smoothed, as a zero-line oscillator — the HA colour/strength turned into a number. | `Candle` | `f64` | zero-mean (price units) | `(period = 5)` (Python) | `period` |
| [`SmoothedHeikinAshi`](/Indicators/Indicator-SmoothedHeikinAshi) | The Heikin-Ashi transform applied to EMA-smoothed OHLC — long, clean runs of same-colour candles for an even clearer trend read. | `Candle` | `SmoothedHeikinAshiOutput { open, high, low, close }` | price units; `low <= open,close <= high` | `(period = 10)` (Python) | `period` |
| [`ThreeLineBreak`](/Indicators/Indicator-ThreeLineBreak) | The trend direction of a line-break chart — a reversal needs the close to break the extreme of the last three lines, filtering out minor pullbacks. | `Candle` | `f64` | `{−1, +1}` | `(lines = 3)` (Python) | `2` (then data-dependent) |

## Candlestick Patterns

Classical 1- / 2- / 3-bar candlestick pattern detectors. All take `Candle`
input and return a signed `f64` (`+1` bullish, `-1` bearish, `0` no signal)
unless noted. Pattern-shape checks only — combine with a trend filter for
actionable signals.

| Indicator | Pattern | Bars | Output | Defaults | Warmup |
|-----------|---------|------|--------|----------|--------|
| [`Doji`](/Indicators/Indicator-Doji) | Indecision — body ≤ threshold·range. | 1 | `f64` (`0` or `+1`) | `body_threshold = 0.1` | `1` |
| [`Hammer`](/Indicators/Indicator-Hammer) | Small body top, long lower shadow ≥ 2·body. | 1 | `f64` (`0` or `+1`) | (no parameters) | `1` |
| [`InvertedHammer`](/Indicators/Indicator-InvertedHammer) | Mirror of Hammer (long upper shadow). | 1 | `f64` (`0` or `+1`) | (no parameters) | `1` |
| [`HangingMan`](/Indicators/Indicator-HangingMan) | Same shape as Hammer, bearish reading at top of uptrend. | 1 | `f64` (`0` or `-1`) | (no parameters) | `1` |
| [`ShootingStar`](/Indicators/Indicator-ShootingStar) | Same shape as Inverted Hammer, bearish reading at top. | 1 | `f64` (`0` or `-1`) | (no parameters) | `1` |
| [`Marubozu`](/Indicators/Indicator-Marubozu) | Full-body candle with (near-)no shadows. | 1 | `f64` (`{-1, 0, +1}`) | `shadow_tolerance = 0.05` | `1` |
| [`SpinningTop`](/Indicators/Indicator-SpinningTop) | Small body, both shadows ≥ 2·body. | 1 | `f64` (`{-1, 0, +1}`) | `body_threshold = 0.3` | `1` |
| [`Engulfing`](/Indicators/Indicator-Engulfing) | 2-bar full-body engulfing reversal. | 2 | `f64` (`{-1, 0, +1}`) | (no parameters) | `2` |
| [`Harami`](/Indicators/Indicator-Harami) | 2-bar inside-body reversal (opposite of Engulfing). | 2 | `f64` (`{-1, 0, +1}`) | (no parameters) | `2` |
| [`PiercingDarkCloud`](/Indicators/Indicator-PiercingDarkCloud) | 2-bar gap-and-recover-past-midpoint reversal. | 2 | `f64` (`{-1, 0, +1}`) | (no parameters) | `2` |
| [`Tweezer`](/Indicators/Indicator-Tweezer) | 2-bar matching-extreme reversal (Top / Bottom). | 2 | `f64` (`{-1, 0, +1}`) | `tolerance = 0.001` | `2` |
| [`MorningEveningStar`](/Indicators/Indicator-MorningEveningStar) | 3-bar reversal: long bar + star + opposite long bar. | 3 | `f64` (`{-1, 0, +1}`) | (no parameters) | `3` |
| [`ThreeSoldiersOrCrows`](/Indicators/Indicator-ThreeSoldiersOrCrows) | 3-bar continuation: three rising / falling long bars. | 3 | `f64` (`{-1, 0, +1}`) | (no parameters) | `3` |
| [`ThreeInside`](/Indicators/Indicator-ThreeInside) | Confirmed Harami: Harami + close past Bar 1 body. | 3 | `f64` (`{-1, 0, +1}`) | (no parameters) | `3` |
| [`ThreeOutside`](/Indicators/Indicator-ThreeOutside) | Confirmed Engulfing: Engulfing + close past Bar 2 close. | 3 | `f64` (`{-1, 0, +1}`) | (no parameters) | `3` |
| [`TwoCrows`](/Indicators/Indicator-TwoCrows) | 3-bar bearish reversal after an advance. | 3 | `f64` (`0` or `-1`) | (no parameters) | `3` |
| [`UpsideGapTwoCrows`](/Indicators/Indicator-UpsideGapTwoCrows) | Two crows holding an upside gap (bearish). | 3 | `f64` (`0` or `-1`) | (no parameters) | `3` |
| [`IdenticalThreeCrows`](/Indicators/Indicator-IdenticalThreeCrows) | Three blacks opening at the prior close, lower closes. | 3 | `f64` (`0` or `-1`) | tolerance = 0.001 | `3` |
| [`ThreeLineStrike`](/Indicators/Indicator-ThreeLineStrike) | Three-bar run struck by an opposite 4th bar. | 4 | `f64` (`{-1, 0, +1}`) | (no parameters) | `4` |
| [`ThreeStarsInSouth`](/Indicators/Indicator-ThreeStarsInSouth) | Three shrinking blacks, rising lows (rare bottom). | 3 | `f64` (`0` or `+1`) | tolerance = 0.001 | `3` |
| [`AbandonedBaby`](/Indicators/Indicator-AbandonedBaby) | Doji isolated by gaps both sides (island reversal). | 3 | `f64` (`{-1, 0, +1}`) | tolerance = 0.001 | `3` |
| [`AdvanceBlock`](/Indicators/Indicator-AdvanceBlock) | Three rising whites, shrinking bodies / rising wicks. | 3 | `f64` (`0` or `-1`) | (no parameters) | `3` |
| [`BeltHold`](/Indicators/Indicator-BeltHold) | Long body opening at one extreme (opening marubozu). | 1 | `f64` (`{-1, 0, +1}`) | shadow_tolerance = 0.05 | `1` |
| [`Breakaway`](/Indicators/Indicator-Breakaway) | 5-bar reversal fading a gapped over-extended run. | 5 | `f64` (`{-1, 0, +1}`) | (no parameters) | `5` |
| [`Counterattack`](/Indicators/Indicator-Counterattack) | 2-bar reversal closing back at the prior close. | 2 | `f64` (`{-1, 0, +1}`) | equal_tolerance = 0.05 | `2` |
| [`DojiStar`](/Indicators/Indicator-DojiStar) | Long body then a gapped doji (reversal warning). | 2 | `f64` (`{-1, 0, +1}`) | (no parameters) | `2` |
| [`DragonflyDoji`](/Indicators/Indicator-DragonflyDoji) | Doji at the top, long lower shadow (bullish). | 1 | `f64` (`0` or `+1`) | (no parameters) | `1` |
| [`GravestoneDoji`](/Indicators/Indicator-GravestoneDoji) | Doji at the bottom, long upper shadow (bearish). | 1 | `f64` (`0` or `-1`) | (no parameters) | `1` |
| [`LongLeggedDoji`](/Indicators/Indicator-LongLeggedDoji) | Doji with long shadows both sides (indecision). | 1 | `f64` (`0` or `+1`) | (no parameters) | `1` |
| [`RickshawMan`](/Indicators/Indicator-RickshawMan) | Centred long-legged doji (balanced indecision). | 1 | `f64` (`0` or `+1`) | (no parameters) | `1` |
| [`EveningDojiStar`](/Indicators/Indicator-EveningDojiStar) | 3-bar bearish top: white, gapped doji, deep black. | 3 | `f64` (`0` or `-1`) | penetration = 0.3 | `3` |
| [`MorningDojiStar`](/Indicators/Indicator-MorningDojiStar) | 3-bar bullish bottom: black, gapped doji, deep white. | 3 | `f64` (`0` or `+1`) | penetration = 0.3 | `3` |
| [`GapSideBySideWhite`](/Indicators/Indicator-GapSideBySideWhite) | Two side-by-side whites holding a gap (continuation). | 3 | `f64` (`{-1, 0, +1}`) | (no parameters) | `3` |
| [`HighWave`](/Indicators/Indicator-HighWave) | Small body, very long shadows both sides (indecision). | 1 | `f64` (`0` or `+1`) | (no parameters) | `1` |
| [`Hikkake`](/Indicators/Indicator-Hikkake) | Inside-bar false-breakout trap. | 3 | `f64` (`{-1, 0, +1}`) | (no parameters) | `3` |
| [`HikkakeModified`](/Indicators/Indicator-HikkakeModified) | TA-Lib modified Hikkake — 4-bar setup whose bar 2 closes near its extreme, confirmed within 3 bars. | 4 | `f64` (`{-1, 0, +1}`) | (no parameters) | `4` |
| [`HomingPigeon`](/Indicators/Indicator-HomingPigeon) | Same-colour harami in a decline (bullish). | 2 | `f64` (`0` or `+1`) | (no parameters) | `2` |
| [`OnNeck`](/Indicators/Indicator-OnNeck) | Weak bounce to the prior low (bearish continuation). | 2 | `f64` (`0` or `-1`) | (no parameters) | `2` |
| [`InNeck`](/Indicators/Indicator-InNeck) | Bounce just into the body (bearish continuation). | 2 | `f64` (`0` or `-1`) | (no parameters) | `2` |
| [`Thrusting`](/Indicators/Indicator-Thrusting) | Bounce toward mid-body, not past (bearish continuation). | 2 | `f64` (`0` or `-1`) | (no parameters) | `2` |
| [`SeparatingLines`](/Indicators/Indicator-SeparatingLines) | Opposite candle reopening at the prior open (continuation). | 2 | `f64` (`{-1, 0, +1}`) | (no parameters) | `2` |
| [`Kicking`](/Indicators/Indicator-Kicking) | Two gapped opposite marubozu (violent reversal). | 2 | `f64` (`{-1, 0, +1}`) | (no parameters) | `2` |
| [`KickingByLength`](/Indicators/Indicator-KickingByLength) | Kicking signed by the longer marubozu. | 2 | `f64` (`{-1, 0, +1}`) | (no parameters) | `2` |
| [`LadderBottom`](/Indicators/Indicator-LadderBottom) | 5-bar bullish reversal after a stepped decline. | 5 | `f64` (`0` or `+1`) | (no parameters) | `5` |
| [`MatHold`](/Indicators/Indicator-MatHold) | 5-bar bullish continuation; shallow gapped rest. | 5 | `f64` (`0` or `+1`) | penetration = 0.5 | `5` |
| [`MatchingLow`](/Indicators/Indicator-MatchingLow) | Two black closes at the same low (support floor). | 2 | `f64` (`0` or `+1`) | (no parameters) | `2` |
| [`LongLine`](/Indicators/Indicator-LongLine) | Range longer than the recent average, body-dominant. | 5 | `f64` (`{-1, 0, +1}`) | period = 5 | `5` |
| [`ShortLine`](/Indicators/Indicator-ShortLine) | Range shorter than the recent average, body-dominant. | 5 | `f64` (`{-1, 0, +1}`) | period = 5 | `5` |
| [`RisingThreeMethods`](/Indicators/Indicator-RisingThreeMethods) | 5-bar bullish continuation; in-range rest. | 5 | `f64` (`0` or `+1`) | (no parameters) | `5` |
| [`FallingThreeMethods`](/Indicators/Indicator-FallingThreeMethods) | 5-bar bearish continuation; in-range rest. | 5 | `f64` (`0` or `-1`) | (no parameters) | `5` |
| [`UpsideGapThreeMethods`](/Indicators/Indicator-UpsideGapThreeMethods) | Two whites gap up, black partly fills (continuation). | 3 | `f64` (`0` or `+1`) | (no parameters) | `3` |
| [`DownsideGapThreeMethods`](/Indicators/Indicator-DownsideGapThreeMethods) | Two blacks gap down, white partly fills (continuation). | 3 | `f64` (`0` or `-1`) | (no parameters) | `3` |
| [`StalledPattern`](/Indicators/Indicator-StalledPattern) | Two long whites then a small one on the shoulder (bearish). | 3 | `f64` (`0` or `-1`) | (no parameters) | `3` |
| [`StickSandwich`](/Indicators/Indicator-StickSandwich) | Two black closes sandwiching a white (support). | 3 | `f64` (`0` or `+1`) | (no parameters) | `3` |
| [`Takuri`](/Indicators/Indicator-Takuri) | Strict dragonfly doji, very long lower shadow. | 1 | `f64` (`0` or `+1`) | (no parameters) | `1` |
| [`ClosingMarubozu`](/Indicators/Indicator-ClosingMarubozu) | Long body, no shadow on the close end. | 1 | `f64` (`{-1, 0, +1}`) | (no parameters) | `1` |
| [`OpeningMarubozu`](/Indicators/Indicator-OpeningMarubozu) | Long body, no shadow on the open end. | 1 | `f64` (`{-1, 0, +1}`) | (no parameters) | `1` |
| [`TasukiGap`](/Indicators/Indicator-TasukiGap) | Counter candle into a gap that holds (continuation). | 3 | `f64` (`{-1, 0, +1}`) | (no parameters) | `3` |
| [`UniqueThreeRiver`](/Indicators/Indicator-UniqueThreeRiver) | Black, new-low black inside, small white (bottom). | 3 | `f64` (`0` or `+1`) | (no parameters) | `3` |
| [`ConcealingBabySwallow`](/Indicators/Indicator-ConcealingBabySwallow) | Rare 4-bar capitulation; black run then engulf. | 4 | `f64` (`0` or `+1`) | (no parameters) | `4` |
| [`DumplingTop`](/Indicators/Indicator-DumplingTop) | The bearish mirror of the Frying Pan Bottom — a gently rounded top (dome) confirmed by a close back below where the dome began. | `period` | `f64` (`{−1, 0}`) | `(period = 9)` (Python) | `period` |
| [`FryPanBottom`](/Indicators/Indicator-FryPanBottom) | A gently rounded (U-shaped) base confirmed by recovery above the rim — a bullish accumulation pattern. | `period` | `f64` (`{0, +1}`) | `(period = 9)` (Python) | `period` |
| [`HaramiCross`](/Indicators/Indicator-HaramiCross) | A stronger Harami — a large real body followed by a Doji contained within it; the total indecision after a strong move makes the reversal more potent. | `2` | `f64` (`{−1, 0, +1}`) | (no parameters) | `2` |
| [`NewPriceLines`](/Indicators/Indicator-NewPriceLines) | The Japanese "eight/ten new price lines" exhaustion count — `count` consecutive higher (or lower) closes warns the run is stretched. | `2` | `f64` (`{−1, 0, +1}`) | `(count = 8)` (Python) | `2` |
| [`TowerTopBottom`](/Indicators/Indicator-TowerTopBottom) | A tall directional bar, a small pause bar, then a tall opposite bar — two "towers" flanking a low wall, a compact reversal. | `3` | `f64` (`{−1, 0, +1}`) | (no parameters) | `3` |
| [`Tristar`](/Indicators/Indicator-Tristar) | Three consecutive Doji where the middle gaps away from its neighbours — a rare top (middle above) or bottom (middle below) reversal. | `3` | `f64` (`{−1, 0, +1}`) | (no parameters) | `3` |

## Market Profile

Session-anchored value-area / opening-range / initial-balance indicators.
All require manual `reset()` at session boundaries.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`ValueArea`](/Indicators/Indicator-ValueArea) | Rolling Market Profile: POC + VAH + VAL via volume bins. | `Candle` | `(poc, vah, val)` | unbounded (price scale) | `(period, bin_count, value_area_pct)` | `period` |
| [`VolumeProfile`](/Indicators/Indicator-VolumeProfile) | Full per-bin volume histogram over a rolling window. | `Candle` | `(price_low, price_high, bins)` | `bins ≥ 0` | `(period=20, bin_count=50)` | `period` |
| [`TpoProfile`](/Indicators/Indicator-TpoProfile) | Time-Price-Opportunity (letter) count per price bucket. | `Candle` | `(price_low, price_high, counts)` | `counts ≥ 0` | `(period=30, bin_count=50)` | `period` |
| [`InitialBalance`](/Indicators/Indicator-InitialBalance) | First-N-bar session range, locked after `period` bars. | `Candle` | `(high, low)` | unbounded (price scale) | `period = 12` | `1` |
| [`OpeningRange`](/Indicators/Indicator-OpeningRange) | Locked first-N range + live breakout-distance from midpoint. | `Candle` | `(high, low, breakout_distance)` | unbounded (price scale) | `period = 6` | `1` |
| [`CompositeProfile`](/Indicators/Indicator-CompositeProfile) | A multi-session volume profile reduced to its point of control and value area — the swing-horizon levels that matter. | `Candle` | `CompositeProfileOutput { poc, vah, val }` | price levels; `val <= poc <= vah` | `(period = 100, bins = 50, value_area_pct = 0.70)` | `period` |
| [`HighLowVolumeNodes`](/Indicators/Indicator-HighLowVolumeNodes) | The price levels of greatest (HVN) and least (LVN) acceptance in a rolling volume profile — magnets and rejection zones. | `Candle` | `HighLowVolumeNodesOutput { hvn, lvn }` | price levels | `(period = 20, bins = 24)` (Python) | `period` |
| [`NakedPoc`](/Indicators/Indicator-NakedPoc) | The nearest untested ("virgin") point of control — a heavily-traded prior-session price the market has not yet revisited, an outstanding magnet. | `Candle` | `f64` | price units | `(session_len = 20, bins = 24)` (Python) | `session_len` (then session-paced) |
| [`ProfileShape`](/Indicators/Indicator-ProfileShape) | Classifies the rolling volume profile by where its point of control sits: P-shape (+1), b-shape (−1), or D/normal (0). | `Candle` | `f64` | `{−1, 0, +1}` | `(period = 20, bins = 24)` (Python) | `period` |
| [`SinglePrints`](/Indicators/Indicator-SinglePrints) | The count of price levels touched by exactly one bar — Market Profile "single prints" that mark fast, low-acceptance moves. | `Candle` | `f64` | `[0, bins]` | `(period = 20, bins = 24)` (Python) | `period` |

## Risk / Performance {#risk-performance}

Risk-adjusted return ratios, drawdown analytics, and tail-risk measures.
Single-stream metrics take `f64` returns / equity; benchmark-relative metrics
take `(asset, benchmark)` pairs.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`SharpeRatio`](/Indicators/Indicator-SharpeRatio) | `(mean - rf) / sample_stddev` rolling. | `f64` | `f64` | unbounded | `(period, rf)` | `period` |
| [`SortinoRatio`](/Indicators/Indicator-SortinoRatio) | Sharpe with downside-only deviation. | `f64` | `f64` | unbounded | `(period, mar)` | `period` |
| [`CalmarRatio`](/Indicators/Indicator-CalmarRatio) | `mean(returns) / max_drawdown(equity)` from window. | `f64` | `f64` | unbounded; `0` if no DD | `period` | `period` |
| [`OmegaRatio`](/Indicators/Indicator-OmegaRatio) | `Σ gains-above-threshold / Σ losses-below`. | `f64` | `f64` | `[0, ∞)` (`Inf` if all-positive) | `(period, threshold)` | `period` |
| [`MaxDrawdown`](/Indicators/Indicator-MaxDrawdown) | Rolling worst peak-to-trough decline. | `f64` (equity) | `f64` | `[0, 1]` | `period` | `period` |
| [`AverageDrawdown`](/Indicators/Indicator-AverageDrawdown) | Rolling mean drawdown depth (same as PainIndex). | `f64` (equity) | `f64` | `[0, 1]` | `period` | `period` |
| [`DrawdownDuration`](/Indicators/Indicator-DrawdownDuration) | Bars elapsed since all-time peak. | `f64` (equity) | `u32` | `[0, ∞)` | (no parameters) | `1` |
| [`PainIndex`](/Indicators/Indicator-PainIndex) | Mean drawdown depth (Becker). | `f64` (equity) | `f64` | `[0, 1]` | `period` | `period` |
| [`ValueAtRisk`](/Indicators/Indicator-ValueAtRisk) | Historical lower-tail quantile, sign-flipped. | `f64` | `f64` | `[0, ∞)` | `(period, confidence)` | `period` |
| [`ConditionalValueAtRisk`](/Indicators/Indicator-ConditionalValueAtRisk) | Mean of returns beyond VaR (Expected Shortfall). | `f64` | `f64` | `[0, ∞)` | `(period, confidence)` | `period` |
| [`ProfitFactor`](/Indicators/Indicator-ProfitFactor) | `Σ positive / Σ \|negative\|` over window. | `f64` | `f64` | `[0, ∞)` (`Inf` if all-positive) | `period` | `period` |
| [`GainLossRatio`](/Indicators/Indicator-GainLossRatio) | `mean(wins) / mean(\|losses\|)`. | `f64` | `f64` | `[0, ∞)` | `period` | `period` |
| [`RecoveryFactor`](/Indicators/Indicator-RecoveryFactor) | Cumulative `net_return / max_drawdown`. | `f64` (equity) | `f64` | unbounded; `0` if no DD | (no parameters) | `1` |
| [`RunningDrawdown`](/Indicators/Indicator-RunningDrawdown) | Since-inception worst peak-to-trough decline, O(1) memory. | `f64` (equity) | `f64` | `[0, 1]` | (no parameters) | `1` |
| [`KellyCriterion`](/Indicators/Indicator-KellyCriterion) | Rolling Kelly fraction `winrate − (1−winrate)/payoff_ratio`. | `f64` | `f64` | unbounded; typically `(0, 1)` | `period` | `period` |
| [`TreynorRatio`](/Indicators/Indicator-TreynorRatio) | `(mean_asset − rf) / Beta`. | `(f64, f64)` | `f64` | unbounded | `(period, rf)` | `period` |
| [`InformationRatio`](/Indicators/Indicator-InformationRatio) | `mean(active) / tracking_error`. | `(f64, f64)` | `f64` | unbounded | `period` | `period` |
| [`Alpha`](/Indicators/Indicator-Alpha) | Jensen's alpha — `mean(asset) − (rf + Beta·(mean_bench − rf))`. | `(f64, f64)` | `f64` | unbounded | `(period, rf)` | `period` |
| [`WinRate`](/Indicators/Indicator-WinRate) | Fraction of strictly-positive returns over `period`. | `f64` | `f64` | `[0, 1]` | `period` | `period` |
| [`Expectancy`](/Indicators/Indicator-Expectancy) | Expected return per unit of average loss (R-multiple). | `f64` | `f64` | unbounded | `period` | `period` |
| [`BurkeRatio`](/Indicators/Indicator-BurkeRatio) | Return per unit of *severe* pain — mean return over the Euclidean norm of the equity-curve drawdowns. | `f64` | `f64` | unbounded (negative for net-losing windows) | `(period = 36)` (Python) | `period` |
| [`CommonSenseRatio`](/Indicators/Indicator-CommonSenseRatio) | One number that must win on both fronts — the profit factor (the body) multiplied by the tail ratio (the extremes). | `f64` | `f64` | `>= 0`, unbounded (`> 1` sound, `< 1` flawed) | `(period = 252)` (Python) | `period` |
| [`GainToPainRatio`](/Indicators/Indicator-GainToPainRatio) | Jack Schwager's return-per-unit-of-downside — the sum of all returns over the sum of the absolute losses. | `f64` | `f64` | unbounded (negative for net-losing windows) | `(period = 12)` (Python) | `period` |
| [`KRatio`](/Indicators/Indicator-KRatio) | Kestner's consistency score — the slope of the cumulative-return curve divided by the standard error of that slope. | `f64` | `f64` | unbounded (sign follows the equity-curve slope) | `(period = 30)` (Python) | `period` |
| [`M2Measure`](/Indicators/Indicator-M2Measure) | The Modigliani–Modigliani measure — the Sharpe ratio rescaled into the benchmark's return units. | `f64` | `f64` | unbounded | `(period = 20, risk_free = 0.0, benchmark_stddev = 0.02)` (Python) | `period` |
| [`MartinRatio`](/Indicators/Indicator-MartinRatio) | The Ulcer Performance Index — mean return over the Ulcer Index (the RMS of percentage drawdowns). | `f64` | `f64` | unbounded (negative for net-losing windows) | `(period = 14)` (Python) | `period` |
| [`SterlingRatio`](/Indicators/Indicator-SterlingRatio) | Return per unit of *typical* pain — mean return over the average drawdown of the compounded equity curve. | `f64` | `f64` | unbounded (negative for net-losing windows) | `(period = 36)` (Python) | `period` |
| [`TailRatio`](/Indicators/Indicator-TailRatio) | The fatness of the right tail against the left — the 95th percentile of returns over the absolute 5th percentile. | `f64` | `f64` | `>= 0`, unbounded (`> 1` = fatter upside, `< 1` = fatter downside) | `(period = 252)` (Python) | `period` |
| [`UpsidePotentialRatio`](/Indicators/Indicator-UpsidePotentialRatio) | The Sortino purist's ratio — average outperformance above a threshold over the downside deviation below it. | `f64` | `f64` | `>= 0`, unbounded | `(period = 20, mar = 0.0)` (Python) | `period` |

## Microstructure

Non-OHLCV analytics over the order book and the trade tape. Order-book
indicators take an `OrderBook` depth snapshot; trade-flow indicators take a
`Trade` (size + aggressor side); price-impact measures take a `TradeQuote` (a
trade paired with the mid at execution); `Footprint` returns a variable-length
per-bucket profile. The Python and Node bindings accept these as plain arrays
(see each deep dive); WASM exposes per-event `update`.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`OrderBookImbalanceTop1`](/Indicators/Indicator-OrderBookImbalanceTop1) | Signed depth pressure at the touch. | `OrderBook` | `f64` | `[−1, 1]` | (no parameters) | `1` |
| [`OrderBookImbalanceTopN`](/Indicators/Indicator-OrderBookImbalanceTopN) | Signed depth pressure over the top `levels`. | `OrderBook` | `f64` | `[−1, 1]` | `levels` | `1` |
| [`OrderBookImbalanceFull`](/Indicators/Indicator-OrderBookImbalanceFull) | Signed depth pressure over the whole book. | `OrderBook` | `f64` | `[−1, 1]` | (no parameters) | `1` |
| [`Microprice`](/Indicators/Indicator-Microprice) | Size-weighted fair value tilting the mid. | `OrderBook` | `f64` | within spread | (no parameters) | `1` |
| [`QuotedSpread`](/Indicators/Indicator-QuotedSpread) | Top-of-book spread in bps of the mid. | `OrderBook` | `f64` | `≥ 0` | (no parameters) | `1` |
| [`DepthSlope`](/Indicators/Indicator-DepthSlope) | Mean per-side OLS slope of cumulative size vs distance. | `OrderBook` | `f64` | `≥ 0` | (no parameters) | `1` |
| [`SignedVolume`](/Indicators/Indicator-SignedVolume) | Trade size signed by aggressor (`±size`). | `Trade` | `f64` | unbounded | (no parameters) | `1` |
| [`CumulativeVolumeDelta`](/Indicators/Indicator-CumulativeVolumeDelta) | Running sum of signed volume. | `Trade` | `f64` | unbounded | (no parameters) | `1` |
| [`TradeImbalance`](/Indicators/Indicator-TradeImbalance) | Rolling `(buy − sell)/(buy + sell)` over `window` trades. | `Trade` | `f64` | `[−1, 1]` | `window` | `window` |
| [`EffectiveSpread`](/Indicators/Indicator-EffectiveSpread) | `2·D·(price − mid)/mid·1e4` bps round-trip cost. | `TradeQuote` | `f64` | unbounded | (no parameters) | `1` |
| [`RealizedSpread`](/Indicators/Indicator-RealizedSpread) | Effective spread net of impact over `horizon`. | `TradeQuote` | `f64` | unbounded | `horizon` | `horizon + 1` |
| [`KylesLambda`](/Indicators/Indicator-KylesLambda) | Rolling OLS price impact per unit signed volume. | `TradeQuote` | `f64` | unbounded | `window` | `window + 1` |
| [`Footprint`](/Indicators/Indicator-Footprint) | Buy/sell volume profile per price bucket. | `Trade` | `FootprintOutput` | per-bucket `≥ 0` | `tick_size` | `1` |
| [`OrderFlowImbalance`](/Indicators/Indicator-OrderFlowImbalance) | Rolling sum of best-level order-flow events (Cont-Kukanov-Stoikov OFI). | `OrderBook` | `f64` | unbounded | `period` | `period + 1` |
| [`Vpin`](/Indicators/Indicator-Vpin) | Volume-bucketed order-flow toxicity (informed trading). | `Trade` | `f64` | `[0, 1]` | `(bucket_volume, num_buckets)` | `1` (then `num_buckets` full buckets) |
| [`AmihudIlliquidity`](/Indicators/Indicator-AmihudIlliquidity) | Mean `\|return\| / traded value`; price-impact liquidity proxy. | `Trade` | `f64` | `[0, ∞)` | `period` | `period + 1` |
| [`RollMeasure`](/Indicators/Indicator-RollMeasure) | Effective spread from the serial covariance of price changes. | `Trade` | `f64` | `[0, ∞)` | `period >= 3` | `period + 1` |
| [`HasbrouckInformationShare`](/Indicators/Indicator-HasbrouckInformationShare) | Each venue's contribution to price discovery — the share of total return variance carried by the first of two synchronised price series. | `(f64, f64)` | `f64` | `[0, 1]` (share of venue x, midpoint of the Cholesky bounds) | `(period = 20)` (Python) | `period + 2` |
| [`Pin`](/Indicators/Indicator-Pin) | The Probability of Informed Trading (EKOP) — estimated from the buy/sell imbalance over a rolling window of trades. | `Trade` | `f64` | `[0, 1]` | `(window = 20)` (Python) | `window` |
| [`TradeSignAutocorrelation`](/Indicators/Indicator-TradeSignAutocorrelation) | The lag-1 autocorrelation of the trade-aggressor side — how strongly signed order flow persists, a footprint of order-splitting and informed execution. | `Trade` | `f64` | `[−1, +1]` | `(period = 20)` (Python) | `period` |

## Derivatives

Perpetual- and dated-futures analytics over a `DerivativesTick` — a single feed
bundling funding rate, mark / index / futures price, open interest,
positioning, taker flow and liquidations. Each indicator reads only the fields
it needs; the Python and Node bindings expose just those fields per `update`
(see each deep dive), and `batch` takes equal-length arrays. WASM exposes
per-tick `update`.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`FundingRate`](/Indicators/Indicator-FundingRate) | The current perpetual funding rate. | `DerivativesTick` | `f64` | unbounded (may be negative) | (no parameters) | `1` |
| [`FundingRateMean`](/Indicators/Indicator-FundingRateMean) | Rolling mean funding rate over `window`. | `DerivativesTick` | `f64` | unbounded | `window` | `window` |
| [`FundingRateZScore`](/Indicators/Indicator-FundingRateZScore) | Funding rate in stddevs from its rolling mean. | `DerivativesTick` | `f64` | unbounded around zero | `window` | `window` |
| [`FundingBasis`](/Indicators/Indicator-FundingBasis) | Perp premium to spot `(mark − index)/index`. | `DerivativesTick` | `f64` | unbounded around zero | (no parameters) | `1` |
| [`OpenInterestDelta`](/Indicators/Indicator-OpenInterestDelta) | Tick-over-tick change in open interest. | `DerivativesTick` | `f64` | unbounded around zero | (no parameters) | `2` |
| [`OIPriceDivergence`](/Indicators/Indicator-OIPriceDivergence) | Relative OI change minus relative price change over `window`. | `DerivativesTick` | `f64` | unbounded around zero | `window` | `window + 1` |
| [`OIWeighted`](/Indicators/Indicator-OIWeighted) | Cumulative OI-weighted mark price. | `DerivativesTick` | `f64` | unbounded (price scale) | (no parameters) | `1` |
| [`LongShortRatio`](/Indicators/Indicator-LongShortRatio) | Aggregate long size over short size. | `DerivativesTick` | `f64` | `≥ 0` (`0` if no shorts) | (no parameters) | `1` |
| [`TakerBuySellRatio`](/Indicators/Indicator-TakerBuySellRatio) | Taker buy volume over taker sell volume. | `DerivativesTick` | `f64` | `≥ 0` (`0` if no sells) | (no parameters) | `1` |
| [`LiquidationFeatures`](/Indicators/Indicator-LiquidationFeatures) | Long/short liquidation → net / total / imbalance. | `DerivativesTick` | `LiquidationFeaturesOutput` | `imbalance ∈ [−1, 1]` | (no parameters) | `1` |
| [`TermStructureBasis`](/Indicators/Indicator-TermStructureBasis) | Dated-future premium to spot `(futures − index)/index`. | `DerivativesTick` | `f64` | unbounded around zero | (no parameters) | `1` |
| [`CalendarSpread`](/Indicators/Indicator-CalendarSpread) | Dated-future premium to the perpetual `(futures − mark)/mark`. | `DerivativesTick` | `f64` | unbounded around zero | (no parameters) | `1` |
| [`EstimatedLeverageRatio`](/Indicators/Indicator-EstimatedLeverageRatio) | Open interest divided by the exchange's coin reserve (CryptoQuant ELR). | `(f64, f64)` = `(open_interest, exchange_reserve)` | `f64` | `[0, ∞)` | (no parameters) | `1` |
| [`FundingImpliedApr`](/Indicators/Indicator-FundingImpliedApr) | The per-interval funding rate annualised — the carry cost (or yield) of holding a perpetual position for a year. | `DerivativesTick` | `f64` | signed fraction (×100 for %) | `(intervals_per_year = 1095)` (8h funding) | `1` |
| [`OiToVolumeRatio`](/Indicators/Indicator-OiToVolumeRatio) | Open interest divided by traded volume — how much position is held versus turned over. | `DerivativesTick` | `f64` | `[0, ∞)` | (no parameters) | `1` |
| [`OpenInterestMomentum`](/Indicators/Indicator-OpenInterestMomentum) | The percentage rate of change of open interest over a lookback — positioning trend rather than the single-tick delta. | `DerivativesTick` | `f64` | signed (percent) | `(period = 5)` (Python) | `period + 1` |
| [`PerpetualPremiumIndex`](/Indicators/Indicator-PerpetualPremiumIndex) | The perpetual's mark price relative to spot — positive means the perp trades at a premium (net long demand), negative a discount. | `DerivativesTick` | `f64` | centred on `0` (fraction) | (no parameters) | `1` |

## Pick the right indicator for…

A short cheat-sheet of "I want X, which indicator?" answers, grounded in
what each indicator actually computes.

- **Fast trend filter, minimal lag.** `Hma` for smoothness + responsiveness,
  `Tema` for further lag reduction at the cost of noise, `Kama` for
  adaptiveness instead of fixed lag.
- **Slow trend filter.** `Sma` is the simplest; `Ema` responds slightly
  faster with the same smoothness budget.
- **Trend-following crossovers.** Two-line crossovers are the textbook entry;
  `MacdIndicator` packages the idea with a signal line and histogram.
- **Trend strength — is there a trend at all?** `Adx` (`> 25` trending,
  `< 20` ranging); `ChoppinessIndex` / `VerticalHorizontalFilter` answer the
  same question without a direction.
- **Overbought / oversold.** `Rsi` is the default; `Stochastic` for faster
  signals; `WilliamsR` for an inverted scale; `Mfi` for a volume-aware RSI.
- **Volatility level vs. momentum.** `Atr` / `TrueRange` for the level;
  `ChaikinVolatility` for whether ranges are expanding or contracting.
- **Breakout level.** `Donchian` upper/lower bands are the Turtle-style
  trigger.
- **Trailing stop.** `Psar`, `SuperTrend`, `ChandelierExit`,
  `ChandeKrollStop` and `AtrTrailingStop` are a whole family of them.
- **Volume confirmation.** `Obv` is the simplest; `ChaikinMoneyFlow` is a
  bounded balance; `Vwap` / `RollingVwap` give a volume-weighted reference.
- **Mean reversion.** `ZScore` flags statistically stretched prices;
  `BollingerBandwidth` / `PercentB` locate price within the bands.

## Source-of-truth files

Every claim above can be checked against the source in
[`crates/wickra-core/src/indicators/`](https://github.com/wickra-lib/wickra/tree/main/crates/wickra-core/src/indicators)
— one file per indicator. The Rust unit tests inside each module are the
ground truth for sample values. Python defaults (the `period = 14` etc.) come
from the `#[pyo3(signature = …)]` attributes in
[`bindings/python/src/lib.rs`](https://github.com/wickra-lib/wickra/blob/main/bindings/python/src/lib.rs);
indicators without a Python default require an explicit argument.

## Alt-Chart Bars

Price-driven chart constructors built on the `BarBuilder` trait (not `Indicator`):
each consumes a candle stream and emits a variable number of completed bars per
candle. They are close-driven and not `Chain`-able.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`RenkoBars`](/Indicators/Indicator-RenkoBars) | Fixed box-size bricks with the two-box reversal rule. | `Candle` | `Vec<RenkoBrick>` | n/a | `box_size` | seeds on 1st candle |
| [`KagiBars`](/Indicators/Indicator-KagiBars) | Reversal-amount line segments. | `Candle` | `Vec<KagiBar>` | n/a | `reversal` | seeds on 1st candle |
| [`PointAndFigureBars`](/Indicators/Indicator-PointAndFigureBars) | Box-size X/O columns with an N-box reversal. | `Candle` | `Vec<PnfColumn>` | n/a | `(box_size, reversal=3)` | seeds on 1st candle |
| [`DollarBars`](/Indicators/Indicator-DollarBars) | Drift-robust OHLC bars — one bar per fixed amount of traded *value* (`price × volume`). | `Candle` | `Vec<DollarBar>` | n/a | `(dollar_per_bar = 50000.0)` | none (emits once accumulated value reaches the threshold) |
| [`ImbalanceBars`](/Indicators/Indicator-ImbalanceBars) | Order-flow bars — sample when cumulative signed tick imbalance becomes one-sided. | `Candle` | `Vec<ImbalanceBar>` | n/a | `(threshold = 20.0)` | none (seeds on the first candle) |
| [`RangeBars`](/Indicators/Indicator-RangeBars) | Fixed price-range bars with no reversal penalty — one bar per `range` of close movement in either direction. | `Candle` | `Vec<RangeBar>` | n/a | `(range = 1.0)` | none (first candle seeds the anchor) |
| [`RunBars`](/Indicators/Indicator-RunBars) | Persistence bars — sample on an uninterrupted run of same-signed ticks. | `Candle` | `Vec<RunBar>` | n/a | `(run_length = 10)` | none (seeds on the first candle) |
| [`ThreeLineBreakBars`](/Indicators/Indicator-ThreeLineBreakBars) | Line-break chart segments — a new line per close extreme, reversing only on a break of the last three lines. | `Candle` | `Vec<LineBreakBar>` | n/a | `(lines = 3)` | none (seeds on the first candle) |
| [`TickBars`](/Indicators/Indicator-TickBars) | Activity-sampled OHLCV bars — one bar per fixed number of input candles (ticks). | `Candle` | `Vec<TickBar>` | n/a | `(ticks = 100)` | none (emits once `ticks` candles accumulate) |
| [`VolumeBars`](/Indicators/Indicator-VolumeBars) | Equal-participation OHLCV bars — one bar per fixed amount of traded volume. | `Candle` | `Vec<VolumeBar>` | n/a | `(volume_per_bar = 1000.0)` | none (emits once accumulated volume reaches the threshold) |

## Market Breadth

Universe-wide breadth indicators built on the `CrossSection` input — one tick
carrying the per-symbol state of the whole universe (each member has a signed
`change`, a `volume`, and `new_high` / `new_low` flags). They aggregate the
cross-section into a single participation reading.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`AbsoluteBreadthIndex`](/Indicators/Indicator-AbsoluteBreadthIndex) | Absolute value of net advancing-minus-declining issues. | `CrossSection` | `f64` | `0..=N` | none | 1 |
| [`AdvanceDecline`](/Indicators/Indicator-AdvanceDecline) | Cumulative net advancing-minus-declining issues. | `CrossSection` | `f64` | unbounded | none | 1 |
| [`AdvanceDeclineRatio`](/Indicators/Indicator-AdvanceDeclineRatio) | Advancing issues divided by declining issues. | `CrossSection` | `f64` | `0..` | none | 1 |
| [`AdVolumeLine`](/Indicators/Indicator-AdVolumeLine) | Cumulative net advancing-minus-declining volume. | `CrossSection` | `f64` | unbounded | none | 1 |
| [`BreadthThrust`](/Indicators/Indicator-BreadthThrust) | 10-period EMA of the advancing-issues share (Zweig). | `CrossSection` | `f64` | `0..=1` | `period=10` | 10 |
| [`BullishPercentIndex`](/Indicators/Indicator-BullishPercentIndex) | Percentage of the universe on a point-and-figure buy signal. | `CrossSection` | `f64` | `0..=100` | none | 1 |
| [`CumulativeVolumeIndex`](/Indicators/Indicator-CumulativeVolumeIndex) | Running total of net advancing volume (advancing − declining volume). | `CrossSection` | `f64` | unbounded | none | 1 |
| [`HighLowIndex`](/Indicators/Indicator-HighLowIndex) | Moving average of the record-high percentage. | `CrossSection` | `f64` | `0..=100` | `period=10` | 10 |
| [`McClellanOscillator`](/Indicators/Indicator-McClellanOscillator) | Spread between a 19/39-period EMA of ratio-adjusted net advances. | `CrossSection` | `f64` | unbounded | none | 1 |
| [`McClellanSummationIndex`](/Indicators/Indicator-McClellanSummationIndex) | Running cumulative total of the McClellan Oscillator. | `CrossSection` | `f64` | unbounded | none | 1 |
| [`NewHighsNewLows`](/Indicators/Indicator-NewHighsNewLows) | Net count of new period highs minus new period lows. | `CrossSection` | `f64` | `-N..=N` | none | 1 |
| [`PercentAboveMa`](/Indicators/Indicator-PercentAboveMa) | Percentage of the universe trading above its reference moving average. | `CrossSection` | `f64` | `0..=100` | none | 1 |
| [`TickIndex`](/Indicators/Indicator-TickIndex) | Instantaneous net advancing-minus-declining issues. | `CrossSection` | `f64` | `-N..=N` | none | 1 |
| [`Trin`](/Indicators/Indicator-Trin) | Advance-decline ratio over the up-down volume ratio (Arms Index). | `CrossSection` | `f64` | `0..` | none | 1 |
| [`UpDownVolumeRatio`](/Indicators/Indicator-UpDownVolumeRatio) | Advancing volume divided by declining volume. | `CrossSection` | `f64` | `0..` | none | 1 |

## Seasonality & Session {#seasonality-session}

Timestamp-driven indicators that key off the wall-clock fields of
`Candle::timestamp` (shifted by a `utc_offset_minutes` constructor argument so
the buckets line up with the relevant exchange session). Session, day and month
rollovers are detected automatically — callers never invoke `reset()` at a
boundary.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`SessionVwap`](/Indicators/Indicator-SessionVwap) | Session-anchored volume-weighted average price. | `Candle` | `f64` | price units | `utc_offset=0` | 1 |
| [`SessionHighLow`](/Indicators/Indicator-SessionHighLow) | Running high / low of the current session. | `Candle` | `{high, low}` | price units | `utc_offset=0` | 1 |
| [`SessionRange`](/Indicators/Indicator-SessionRange) | Per-session (Asia / EU / US) high-low range. | `Candle` | `{asia, eu, us}` | `>= 0` | `utc_offset=0` | 1 |
| [`AverageDailyRange`](/Indicators/Indicator-AverageDailyRange) | Mean high-low range of the last N completed sessions. | `Candle` | `f64` | `>= 0` | `period=14, utc_offset=0` | `period` |
| [`OvernightGap`](/Indicators/Indicator-OvernightGap) | Close-to-open return across the session boundary. | `Candle` | `f64` | unbounded | `utc_offset=0` | 2 |
| [`OvernightIntradayReturn`](/Indicators/Indicator-OvernightIntradayReturn) | Splits the session return into overnight + intraday legs. | `Candle` | `{overnight, intraday}` | unbounded | `utc_offset=0` | 2 |
| [`TurnOfMonth`](/Indicators/Indicator-TurnOfMonth) | Mean daily return inside the turn-of-month window. | `Candle` | `f64` | unbounded | `n_first=3, n_last=1, utc_offset=0` | 2 |
| [`SeasonalZScore`](/Indicators/Indicator-SeasonalZScore) | Z-score of the current return vs the same hour-of-day history. | `Candle` | `f64` | unbounded | `utc_offset=0` | 2 |
| [`TimeOfDayReturnProfile`](/Indicators/Indicator-TimeOfDayReturnProfile) | Mean bar return bucketed by intraday time. | `Candle` | `bins[]` | unbounded | `buckets=24, utc_offset=0` | 2 |
| [`DayOfWeekProfile`](/Indicators/Indicator-DayOfWeekProfile) | Mean bar return bucketed by weekday. | `Candle` | `bins[7]` | unbounded | `utc_offset=0` | 2 |
| [`IntradayVolatilityProfile`](/Indicators/Indicator-IntradayVolatilityProfile) | Return standard deviation bucketed by intraday time. | `Candle` | `bins[]` | `>= 0` | `buckets=24, utc_offset=0` | 2 |
| [`VolumeByTimeProfile`](/Indicators/Indicator-VolumeByTimeProfile) | Mean traded volume bucketed by intraday time. | `Candle` | `bins[]` | `>= 0` | `buckets=24, utc_offset=0` | 1 |

## Chart Patterns

Swing-based classical chart patterns built on a non-repainting percent-threshold pivot tracker (5% swings). Each emits the uniform pattern sign — `+1` bullish, `-1` bearish, `0` otherwise — and is parameter-free.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`DoubleTopBottom`](/Indicators/Indicator-DoubleTopBottom) | Twin-peak / twin-trough reversal on the second matching extreme. | `Candle` | `f64` | `{-1, 0, +1}` | none | 4 |
| [`TripleTopBottom`](/Indicators/Indicator-TripleTopBottom) | Three matching peaks / troughs — a stronger reversal. | `Candle` | `f64` | `{-1, 0, +1}` | none | 6 |
| [`HeadAndShoulders`](/Indicators/Indicator-HeadAndShoulders) | Central head, two matching shoulders, flat neckline (and inverse). | `Candle` | `f64` | `{-1, 0, +1}` | none | 6 |
| [`Triangle`](/Indicators/Indicator-Triangle) | Converging trendlines: ascending +1, descending -1, symmetrical leans with the last swing. | `Candle` | `f64` | `{-1, 0, +1}` | none | 5 |
| [`Wedge`](/Indicators/Indicator-Wedge) | Same-direction converging trendlines: rising wedge -1, falling wedge +1. | `Candle` | `f64` | `{-1, 0, +1}` | none | 5 |
| [`FlagPennant`](/Indicators/Indicator-FlagPennant) | Shallow consolidation against a pole — continuation in the pole direction. | `Candle` | `f64` | `{-1, 0, +1}` | none | 4 |
| [`RectangleRange`](/Indicators/Indicator-RectangleRange) | Flat support / resistance — mean-reversion off the touched boundary. | `Candle` | `f64` | `{-1, 0, +1}` | none | 5 |
| [`CupAndHandle`](/Indicators/Indicator-CupAndHandle) | Rounded base with a shallow handle near the rim (and inverse). | `Candle` | `f64` | `{-1, 0, +1}` | none | 5 |

## Harmonic Patterns

Fibonacci-ratio harmonic patterns read from the last four or five confirmed swing pivots (X-A-B-C-D). Each emits `+1` when the terminal point D is a swing low (bullish), `-1` when D is a swing high, `0` otherwise; parameter-free, with the Fibonacci windows baked in as documented constants.

| Indicator | One-liner | Input | Output | Range | Defaults | Warmup |
|-----------|-----------|-------|--------|-------|----------|--------|
| [`Abcd`](/Indicators/Indicator-Abcd) | Four-point AB=CD: BC retraces AB, CD mirrors AB. | `Candle` | `f64` | `{-1, 0, +1}` | none | 5 |
| [`Gartley`](/Indicators/Indicator-Gartley) | Five-point harmonic with a 0.786 D completion. | `Candle` | `f64` | `{-1, 0, +1}` | none | 6 |
| [`Butterfly`](/Indicators/Indicator-Butterfly) | Five-point harmonic with an extended (1.27-1.618 XA) D. | `Candle` | `f64` | `{-1, 0, +1}` | none | 6 |
| [`Bat`](/Indicators/Indicator-Bat) | Five-point harmonic with a shallow B and 0.886 D. | `Candle` | `f64` | `{-1, 0, +1}` | none | 6 |
| [`Crab`](/Indicators/Indicator-Crab) | Five-point harmonic with the deepest (1.618 XA) D. | `Candle` | `f64` | `{-1, 0, +1}` | none | 6 |
| [`Shark`](/Indicators/Indicator-Shark) | Five-point harmonic with an expansion leg and 0.886-1.13 D. | `Candle` | `f64` | `{-1, 0, +1}` | none | 6 |
| [`Cypher`](/Indicators/Indicator-Cypher) | Five-point harmonic whose D retraces XC by 0.786. | `Candle` | `f64` | `{-1, 0, +1}` | none | 6 |
| [`ThreeDrives`](/Indicators/Indicator-ThreeDrives) | Three symmetric drives with extension legs. | `Candle` | `f64` | `{-1, 0, +1}` | none | 6 |

## Fibonacci

Swing-based Fibonacci tooling built on the same non-repainting 5% pivot tracker as the chart and harmonic patterns. Each is parameter-free and emits a struct of price levels (or, for time zones, timing flags) for the most recent confirmed swing; the geometric tools (fan, arcs, channel) normalise their geometry to the swing leg's bar-width so the output is chart-scale-free. All return `None` until enough pivots have confirmed.

| Indicator | One-liner | Input | Output | Defaults | Warmup |
|-----------|-----------|-------|--------|----------|--------|
| [`FibRetracement`](/Indicators/Indicator-FibRetracement) | Seven retracement levels (0-100%) of the last swing leg. | `Candle` | 7×`f64` | none | 2 |
| [`FibExtension`](/Indicators/Indicator-FibExtension) | Five extension ratios (127.2-261.8%) projected beyond the leg. | `Candle` | 5×`f64` | none | 2 |
| [`FibProjection`](/Indicators/Indicator-FibProjection) | A-B-C measured-move target zone projected from C. | `Candle` | 4×`f64` | none | 3 |
| [`AutoFib`](/Indicators/Indicator-AutoFib) | Retracement anchored on the dominant recent leg. | `Candle` | 7×`f64` | none | 2 |
| [`GoldenPocket`](/Indicators/Indicator-GoldenPocket) | The 0.618-0.65 optimal-trade-entry band. | `Candle` | 3×`f64` | none | 2 |
| [`FibConfluence`](/Indicators/Indicator-FibConfluence) | Densest cluster of retracement levels across recent legs. | `Candle` | 2×`f64` | none | 3 |
| [`FibFan`](/Indicators/Indicator-FibFan) | Trendlines fanning through the leg's retracement levels. | `Candle` | 3×`f64` | none | 2 |
| [`FibArcs`](/Indicators/Indicator-FibArcs) | Semicircular retracement levels decaying over time. | `Candle` | 3×`f64` | none | 2 |
| [`FibChannel`](/Indicators/Indicator-FibChannel) | Sloped base trendline plus parallel Fibonacci offsets. | `Candle` | 4×`f64` | none | 3 |
| [`FibTimeZones`](/Indicators/Indicator-FibTimeZones) | Markers at Fibonacci bar-distances from the latest pivot. | `Candle` | 2×`f64` | none | 2 |

## See also

- [Warmup Periods](Warmup-Periods) — verified table of every indicator's
  `warmup_period()`.
- [Indicator Chaining](/Indicator-Chaining) — combining indicators with
  `Chain` and the stacked-warmup rule.
- [Quickstart: Rust](Quickstart-Rust), [Quickstart: Python](Quickstart-Python),
  [Quickstart: Node](Quickstart-Node) — language-specific API surfaces.
- Source: <https://github.com/wickra-lib/wickra>
