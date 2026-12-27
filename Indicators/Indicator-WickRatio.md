# Candle Wick Ratio

> The signed imbalance between the upper and lower shadows as a fraction of the
> bar range — the rejection asymmetry of a candle.

## Quick reference

| Field | Value |
|-------|-------|
| Family | Price Statistics |
| Input type | `Candle` |
| Output type | `f64` |
| Output range | `[−1, +1]` |
| Default parameters | none (stateless per-bar transform) |
| Warmup period | `1` |
| Interpretation | `+1` all upper shadow (shooting-star); `−1` all lower shadow (hammer); `0` symmetric / wickless. |

## Formula

```
upper_wick  = high − max(open, close)
lower_wick  = min(open, close) − low
WickRatio   = (upper_wick − lower_wick) / (high − low)
```

Where [BodySizePct](/Indicators/Indicator-BodySizePct) measures how much of the range is
body, this measures *which side* the wicks fall on — the rejection asymmetry many
reversal setups depend on. A zero-range bar yields `0`.

Source: `crates/wickra-core/src/indicators/wick_ratio.rs`.

## Parameters

None. The constructor is `WickRatio::new()`.

## Inputs / Outputs

From `crates/wickra-core/src/indicators/wick_ratio.rs`:

```rust
use wickra::{Candle, Indicator, WickRatio};
// WickRatio: Input = Candle, Output = f64
const _: fn(&mut WickRatio, Candle) -> Option<f64> = <WickRatio as Indicator>::update;
```

[Signatures](/Conventions#signatures): candle, or OHLC arrays.

## Warmup

`warmup_period()` is `1`. Shadows are compared with each other, not with those of earlier
bars.

## Edge cases

- **Upper-shadow dominance.** A long upper wick gives a positive reading
  (`+2.5/3` for the test bar); pinned by `upper_shadow_dominates_is_positive`.
- **Lower-shadow dominance.** A hammer gives a negative reading; pinned by
  `lower_shadow_dominates_is_negative`.
- **Symmetric wicks.** Equal shadows give `0`; pinned by `symmetric_wicks_are_zero`.
- **Zero-range bar.** No shadows, so `0` instead of a division by zero.
- **Bounds.** Output is always in `[−1, 1]` (since `|upper − lower| <= range`);
  pinned by `stays_within_unit_range`.

## Examples

### Rust

Four bars that all run from 100 to 110; only open and close move:

| Shape | Open | Close | Upper shadow | Lower shadow | WickRatio |
|---|---|---|---|---|---|
| hammer | 108 | 109 | 1 | 8 | `−0.7` |
| shooting star | 102 | 101 | 8 | 1 | `+0.7` |
| long-legged doji | 105 | 105 | 5 | 5 | `0` |
| marubozu | 100 | 110 | 0 | 0 | `0` |

```rust
use wickra::{BatchExt, Candle, WickRatio};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let shapes = [(108.0, 109.0), (102.0, 101.0), (105.0, 105.0), (100.0, 110.0)];
    let bars: Vec<Candle> = shapes
        .iter()
        .map(|&(o, c)| Candle::new(o, 110.0, 100.0, c, 1.0, 0).unwrap())
        .collect();
    println!("{:?}", WickRatio::new().batch(&bars));
    Ok(())
}
```

Output:

```
[Some(-0.7), Some(0.7), Some(0.0), Some(0.0)]
```

### Python

```python
import numpy as np
import wickra as ta

o, c = [108.0, 102.0, 105.0, 100.0], [109.0, 101.0, 105.0, 110.0]
print(np.round(ta.WickRatio().batch(o, [110.0] * 4, [100.0] * 4, c), 2))
```

Output:

```
[-0.7  0.7  0.   0. ]
```

### Node

```javascript
const ta = require('wickra');
console.log(new ta.WickRatio().update(108, 110, 100, 109));
```

Output:

```
-0.7
```

## Interpretation

`WickRatio` captures intrabar rejection: a strongly positive reading is a long
upper shadow (sellers rejected higher prices — shooting-star geometry), a
strongly negative reading a long lower shadow (buyers rejected lower prices —
hammer geometry). Combine with [BodySizePct](/Indicators/Indicator-BodySizePct) (a small
body plus a one-sided wick is the canonical pin-bar) to build reversal filters.

## Common pitfalls

- **Not a pattern detector.** This is a continuous geometry feature, not a
  yes/no pattern — threshold it yourself, or use the dedicated candlestick
  pattern indicators (e.g. [Indicator-Hammer](/Indicators/Indicator-Hammer)).

## References

Candlestick shadow / rejection geometry; Nison (1991).

## What a zero means

The doji and the marubozu in the example both read `0`, for opposite reasons: one was
rejected equally on both sides, the other on neither. The ratio alone cannot tell them
apart; the body's share of the bar can, it is `0` for the doji and `1` for the marubozu.

The colour of the body plays no part either. A hammer and a hanging man are the same shape
in different trends and get the same value, so the trend has to come from another indicator.

## See also

- [Indicator-BodySizePct](/Indicators/Indicator-BodySizePct) — body fill.
- [Indicator-Hammer](/Indicators/Indicator-Hammer) — a dedicated lower-shadow pattern.
- [All price statistics](/Indicators-Overview#price-statistics)
