# Minus Directional Indicator (-DI)

> `MINUS_DI` says which share of all recent price range was new ground for the
> sellers. Crossing above `PLUS_DI` it marks the moment a rally hands over.

## Quick reference

| Field | Value |
|-------|-------|
| Family | Trend & Directional |
| Input type | `Candle` (uses `high`, `low`, `close`) |
| Output type | `f64` |
| Output range | `[0, 100]` |
| Default parameters | `period = 14` in Python |
| Warmup period | `period + 1` |
| Interpretation | Above `+DI`: sellers hold the direction. |

## Formula

```
−DI = 100 · smoothed(−DM) / smoothed(TR)
```

The numerator is [`MinusDm`](/Indicators/Indicator-MinusDm), the denominator the
[true range](/Indicators/Indicator-TrueRange) under the same Wilder smoothing. A down
move can never be longer than the true range of its bar, which is why the quotient ends at
`100`. The division comes before the multiplication in `minus_di.rs`: if every bit of range
was downward movement the result is `100` exactly.

## Parameters

| Name | Type | Default | Valid range | Description | Source |
|------|------|---------|-------------|-------------|--------|
| `period` | `usize` | `14` (Python) | `>= 1` | One length for numerator and denominator. | `minus_di.rs:52` |

## Inputs / Outputs

```rust
use wickra::{Indicator, MinusDi, Candle};
// MinusDi: Input = Candle, Output = f64
const _: fn(&mut MinusDi, Candle) -> Option<f64> = <MinusDi as Indicator>::update;
```

The previous close matters here, unlike in `MinusDm`: a gap down widens the true range.
[Signatures](/Conventions#signatures): high, low, close.

## Warmup

`period + 1` candles, the same as for `PlusDi`, `Dx` and `MinusDm`. All four can therefore
be fed side by side and answer on the same bar.

## Edge cases

- **No range at all.** Identical bars with `high == low` would divide zero by zero; the
  result is `0` (`flat_market_returns_zero`).
- **A gap down.** The move from low to low counts in full, and so does the gap in the true
  range, so the line rises but stays inside its scale.
- **Reset.** `di.reset()` clears both smoothed sums; do it on every line of the directional
  system or their crossings compare different windows (`reset_restores_initial_state`).

## Examples

A rally of four points turns at the fifth bar. Every bar is two points tall.

### Rust

```rust
use wickra::{Candle, Indicator, MinusDi, PlusDi};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let closes = [50.0, 51.0, 52.0, 53.0, 54.0, 52.0, 49.0, 47.0, 46.0];
    let (mut plus, mut minus) = (PlusDi::new(3)?, MinusDi::new(3)?);
    for c in closes {
        let bar = Candle::new(c, c + 1.0, c - 1.0, c, 1.0, 0)?;
        if let (Some(p), Some(m)) = (plus.update(bar), minus.update(bar)) {
            println!("{c}: +DI {p:.2}  -DI {m:.2}");
        }
    }
    Ok(())
}
```

Output:

```
53: +DI 50.00  -DI 0.00
54: +DI 50.00  -DI 0.00
52: +DI 28.57  -DI 28.57
49: +DI 15.38  -DI 50.00
47: +DI 10.13  -DI 55.70
46: +DI 7.55  -DI 54.25
```

One bar after the top the lines meet, at the second they have crossed. On the last bar the
fall slows from two points to one, and `−DI` gives way although the price is at its low.

### Python

```python
import numpy as np
import wickra as ta

close = np.array([50.0, 51.0, 52.0, 53.0, 54.0, 52.0, 49.0, 47.0, 46.0])
minus = np.asarray(ta.MINUS_DI(3).batch(close + 1, close - 1, close))
plus = np.asarray(ta.PLUS_DI(3).batch(close + 1, close - 1, close))
print(np.flatnonzero(minus > plus))
```

Output:

```
[6 7 8]
```

### Node

```javascript
const ta = require('wickra');
const di = new ta.MINUS_DI(3);
for (const c of [50, 51, 52, 53, 54, 52, 49]) {
  const v = di.update(c + 1, c - 1, c);
  if (v !== null) console.log(c, v.toFixed(2));
}
```

Output:

```
53 0.00
54 0.00
52 28.57
49 50.00
```

## Interpretation

Watch three things: that the line is above [`PlusDi`](/Indicators/Indicator-PlusDi), that
it is still rising, and that [`Adx`](/Indicators/Indicator-Adx) agrees that there is a
trend at all. A cross in a sideways market is common and means little. For a short
position, a falling `−DI` is the earlier warning, the cross back the later one.

## Common pitfalls

- **Taking `−DI = 50` for "half the bars fell".** It is a share of range, not of bars: one
  long down bar can outweigh several small ones.
- **Expecting `+DI` and `−DI` to add up to `100`.** Overlap between bars belongs to neither.
  In the example they sum to `50` during the rally.

## References

Part of Wilder's directional system of 1978, see [`Adx`](/Indicators/Indicator-Adx) for the
book. TA-Lib has the same line as `MINUS_DI`.

## See also

- [Indicator-PlusDi](/Indicators/Indicator-PlusDi) — the line it is read against.
- [Indicator-Dx](/Indicators/Indicator-Dx) — the distance between the two, as one number.
- [Indicator-MinusDm](/Indicators/Indicator-MinusDm) — which bars count as downward movement.
