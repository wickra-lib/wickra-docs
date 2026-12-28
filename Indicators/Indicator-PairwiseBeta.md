# Pairwise Return Beta (PairwiseBeta)

> Rolling OLS slope of one asset's **log-returns** on another's. Unlike
> [Beta](/Indicators/Indicator-Beta), which regresses the raw inputs it is fed,
> PairwiseBeta differences prices into log-returns internally — the
> conventional way to measure cross-asset beta, where a beta on price
> levels would be dominated by the shared trend.

## Quick reference

| Item                | Value                                                   |
|---------------------|---------------------------------------------------------|
| Family              | Price Statistics                                        |
| Input type          | `(f64, f64)` — `(a, b)` price pair                       |
| Output type         | `f64`                                                   |
| Output range        | unbounded                                               |
| Default parameters  | `period = 20` (`>= 2`)                                  |
| Warmup period       | `period + 1`                                            |
| Interpretation      | Cross-asset return sensitivity                          |

## When to use it

Use the pairwise beta for the hedge ratio between two assets in return space.
It turns both price series into log returns internally and regresses one on the
other, so it is the conventional cross-asset beta: 1.3 means a 1 % move in `b`
has come with a 1.3 % move in `a`. Plain [beta](/Indicators/Indicator-Beta) regresses whatever
it is fed, so it needs returns as input to mean the same. The
[pair spread z-score](/Indicators/Indicator-PairSpreadZScore) uses a hedge ratio to build a
tradable spread, and [Pearson correlation](/Indicators/Indicator-PearsonCorrelation) says how
reliable the relationship is.

## Formula

```
rₐ = ln(aₜ / aₜ₋₁)          (log-returns, computed internally)
r_b = ln(bₜ / bₜ₋₁)
Beta = cov(rₐ, r_b) / var(r_b)   over the trailing `period` returns
```

Population formulas. Each `update` is O(1) via four running sums.
See `crates/wickra-core/src/indicators/pairwise_beta.rs`.

## Parameters

| Name     | Type    | Default | Constraint | Description |
|----------|---------|---------|------------|-------------|
| `period` | `usize` | `20`    | `>= 2`     | Rolling window of return pairs. |

## Inputs / Outputs

`Indicator<Input = (f64, f64), Output = f64>`. Feed **raw prices** `(a, b)`;
the indicator forms the log-returns for you. Python:
`PairwiseBeta(period).batch(a, b)` returns an `array.array('d')` with `NaN`
warmup. Node and WASM expose the same `update(a, b)` / `batch(a, b)` shape.

## Warmup

`warmup_period() == period + 1` — one prior price to seed the first return,
then `period` returns to fill the window.

## Edge cases

- **Flat benchmark returns.** `var(r_b) = 0`; the indicator returns `0.0`
  rather than NaN.
- **Bad tick.** If either price is not finite or not positive the pair is skipped. The next
  good pair is measured from the last good one, so its return spans the gap.
- **Reset.** Clears the previous-price reference and all running sums.

## Examples

### Rust

```rust
use wickra::{Indicator, PairwiseBeta};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut b = PairwiseBeta::new(20)?;
    for i in 0..60 {
        let bench = 100.0 + 10.0 * (f64::from(i) * 0.5).sin();
        let asset = bench * bench; // log-returns are exactly 2× ⇒ beta 2
        let _ = b.update((asset, bench));
    }
    Ok(())
}
```

### Python

```python
import numpy as np
import wickra as ta

b = 100.0 + 10.0 * np.sin(np.arange(60) * 0.5)
a = b ** 2                      # a's log-returns are exactly twice b's
print(ta.PairwiseBeta(20).batch(a, b)[-1])  # ~2.0
```

### Node

```javascript
const wickra = require('wickra');
const pb = new wickra.PairwiseBeta(20);
// feed prices (a, b): pb.update(a, b)
```

## Interpretation

- **Beta > 1.** `a`'s returns amplify `b`'s — a higher-volatility leg.
- **Beta ≈ 1.** The two move one-for-one in return space.
- **Beta < 0.** Inverse return relationship — the basis for a hedge.

## Common pitfalls

- **Levels vs returns.** Use [Beta](/Indicators/Indicator-Beta) if you have already
  differenced your inputs into returns; use PairwiseBeta to pass raw prices
  and have returns computed for you.
- **Period choice.** Short windows are noisy; long windows hide regime
  shifts.

## See also

- [Beta](/Indicators/Indicator-Beta) — same OLS slope on the raw inputs you feed it.
- [PairSpreadZScore](/Indicators/Indicator-PairSpreadZScore) — the spread between two
  cointegrated legs.
- [PearsonCorrelation](/Indicators/Indicator-PearsonCorrelation) — unit-free cousin.
- [Indicators-Overview](/Indicators-Overview) — full taxonomy.
