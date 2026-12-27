# Funding Rate Moving Average (FundingRateMean)

> The rolling mean funding rate over a trailing window of ticks. Smoothing the
> raw rate reveals the persistent carry regime behind the per-interval noise.

## Quick reference

| Item                | Value                                                          |
|---------------------|----------------------------------------------------------------|
| Family              | Derivatives                                                    |
| Input type          | [`DerivativesTick`](/Conventions#derivatives-tick)               |
| Output type         | `f64` (rate per funding interval)                              |
| Output range        | unbounded; may be negative                                     |
| Default parameters  | `window`                                                       |
| Warmup period       | `window`                                                       |
| Interpretation      | Sustained carry regime                                        |

## When to use it

Use the funding rate mean to see the carry regime behind the per-interval noise
of the [funding rate](/Indicators/Indicator-FundingRate): a positive mean over the window is a
market that has paid to be long for a while, a negative one a market paying to
be short. A strategy that collects funding sizes on this average, not on the
latest print. The [funding rate z-score](/Indicators/Indicator-FundingRateZScore) tells how
far today's rate sits from this mean, and the [funding basis](/Indicators/Indicator-FundingBasis)
separates a real premium from a stale rate.

## Formula

```
mean = (1 / window) · Σ fundingRate over the last `window` ticks
```

A simple moving average of the funding field, maintained in O(1) per tick via a
running sum over a `VecDeque`. See
`crates/wickra-core/src/indicators/funding_rate_mean.rs`.

## Parameters

| Name     | Meaning                          | Constraint |
|----------|----------------------------------|------------|
| `window` | number of ticks in the average   | `>= 1`     |

`FundingRateMean::new(window)` averages the last `window` rates; with one funding interval
per tick, `window = 3` is a day on a venue that settles every eight hours. `0` is an error.

## Inputs / Outputs

Averaging happens over the rates alone: `update(funding_rate)`. Python / Node `batch` accept
a single `funding_rate` array and return a 1-D array (`NaN` during warmup); WASM
is streaming-only.

## Warmup

`warmup_period() == window`; the first mean lands on the `window`-th tick.

## Edge cases

- **Negative funding.** Averages straight through; a negative mean marks a
  sustained discount / crowded-short regime.
- **Window of one.** Degenerates to the raw [FundingRate](/Indicators/Indicator-FundingRate).

## Examples

### Rust

```rust
use wickra::{DerivativesTick, FundingRateMean, Indicator};

fn tick(rate: f64) -> DerivativesTick {
    DerivativesTick::new(rate, 100.0, 100.0, 100.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0)
        .unwrap()
}

let mut frm = FundingRateMean::new(2).unwrap();
assert_eq!(frm.update(tick(0.001)), None);
assert_eq!(frm.update(tick(0.003)), Some(0.002));
```

### Python

```python
import wickra as ta

frm = ta.FundingRateMean(2)
print(frm.update(0.001))  # None
print(frm.update(0.003))  # 0.002
```

### Node

```js
const { FundingRateMean } = require('wickra');

const frm = new FundingRateMean(2);
console.log(frm.update(0.001)); // null
console.log(frm.update(0.003)); // 0.002
```

## Interpretation

The mean strips the per-interval jitter from funding and leaves the regime: a
positive mean is a market that has been paying to be long for a while, a
negative one a market paying to be short. Pair it with the spot
[FundingBasis](/Indicators/Indicator-FundingBasis) to separate a genuine carry from a
stale-funding artefact.

## Common pitfalls

- **Window vs funding interval.** `window` counts ticks, not hours; size it
  against your tick cadence to get a meaningful lookback in wall-clock time.
- **Warmup is `None`.** No output until the window fills — the bindings emit
  `NaN` there.

## See also

- [FundingRate](/Indicators/Indicator-FundingRate) — the raw rate.
- [FundingRateZScore](/Indicators/Indicator-FundingRateZScore) — the normalised extreme.
- [All derivatives indicators](/Indicators-Overview#derivatives)
