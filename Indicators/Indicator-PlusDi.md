# Plus Directional Indicator (+DI)

> Wilder's Plus Directional Indicator (`PLUS_DI`) — `100 · smoothed(+DM) /
> smoothed(TR)`, the bullish half of the directional system behind `Adx`.

## Quick reference

| Field | Value |
|-------|-------|
| Family | Trend & Directional |
| Input type | `Candle` (uses `high`, `low`, `close`) |
| Output type | `f64` |
| Output range | `[0, 100]` |
| Default parameters | `period = 14` in Python |
| Warmup period | `period + 1` |
| Interpretation | Strength of upward directional movement, normalised by true range; `> −DI` marks an up-trend. |

## Formula

For each bar, with Wilder-smoothing over `period`:

```
+DI = 100 · smoothed(+DM) / smoothed(TR)
```

where `+DM` is the [plus directional movement](/Indicators/Indicator-PlusDm) and `TR` is the
true range. Both running sums are seeded over the first `period` raw values, then
advanced by the Wilder recursion `smoothed − smoothed / period + raw`. Dividing
`+DM` by true range normalises it to a `0–100` scale that is comparable across
instruments. When the smoothed true range is zero (a perfectly flat market) the
indicator returns `0`. Source: `plus_di.rs`.

## Parameters

| Name | Type | Default | Valid range | Description | Source |
|------|------|---------|-------------|-------------|--------|
| `period` | `usize` | `14` (Python) | `>= 1` | Wilder smoothing length; `14` is his own. | `plus_di.rs:52` |

## Inputs / Outputs

```rust
use wickra::{Indicator, PlusDi, Candle};
// PlusDi: Input = Candle, Output = f64
const _: fn(&mut PlusDi, Candle) -> Option<f64> = <PlusDi as Indicator>::update;
```

[Signatures](/Conventions#signatures): high, low, close.

## Warmup

Movement and true range both look at the bar before, so the first candle yields neither.
`period` complete pairs then make the seed: `warmup_period()` is `period + 1`, `15` with
Wilder's setting.

## Edge cases

- **Flat market.** With no range and no movement the smoothed true range is
  zero, so `+DI` is returned as `0` rather than `NaN`.
- **Strong up-trend.** In a clean up-trend `+DI` is large and bounded by `100`.
  The unit test `uptrend_drives_plus_di_high` pins `0 < last <= 100`.
- **Reset.** `di.reset()` drops numerator, denominator and previous close
  (`reset_restores_initial_state`).

## Examples

### Rust

```rust
use wickra::{BatchExt, Candle, Indicator, PlusDi};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Each bar shifts up by 2 with a constant range of 4: +DM = 2, TR = 4 per bar.
    let c = |h: f64, l: f64, cl: f64| Candle::new(cl, h, l, cl, 1.0, 0).unwrap();
    let candles: Vec<Candle> = (0..5)
        .map(|i| c(102.0 + 2.0 * i as f64, 98.0 + 2.0 * i as f64, 101.0 + 2.0 * i as f64))
        .collect();
    let mut di = PlusDi::new(3)?;
    println!("{:?}", di.batch(&candles));
    Ok(())
}
```

Output:

```
[None, None, None, Some(50.0), Some(50.0)]
```

With a steady `+DM = 2` and `TR = 4` per bar, the seed gives
`100 · (3·2) / (3·4) = 50`, and the Wilder step holds it there. (The
`uptrend_drives_plus_di_high` test pins the qualitative `0 < +DI <= 100`
contract.)

### Python

```python
import numpy as np
import wickra as ta

di = ta.PLUS_DI(3)
i = np.arange(5.0)
print(di.batch(102 + 2 * i, 98 + 2 * i, 101 + 2 * i))
```

Output:

```
[nan nan nan 50. 50.]
```

### Node

```javascript
const ta = require('wickra');
const di = new ta.PLUS_DI(3);
for (let i = 0; i < 5; i++) console.log(di.update(102 + 2 * i, 98 + 2 * i, 101 + 2 * i));
```

Output:

```
null
null
null
50
50
```

## Interpretation

`+DI` is the bullish leg of Wilder's directional system. Read it relative to
[`MinusDi`](/Indicators/Indicator-MinusDi): `+DI > −DI` marks an up-trending regime, and the
two lines crossing is a classic trend-change signal. The spread between them,
normalised, is [`Dx`](/Indicators/Indicator-Dx); the Wilder average of `DX` is
[`Adx`](/Indicators/Indicator-Adx), which measures trend *strength* regardless of direction.

Use `+DI`/`−DI` crossings for direction and `Adx` for whether the trend is strong
enough to trade.

## Common pitfalls

- **Reading `+DI` alone.** A high `+DI` is only meaningful against `−DI` and
  `Adx`; in a choppy market both DIs can be moderate with no tradeable trend.
- **Period mismatch with `Adx`.** `PlusDi`, `MinusDi` and `Adx` should share the
  same `period` to be comparable; mixing lengths breaks the crossover logic.

## References

J. Welles Wilder Jr., *New Concepts in Technical Trading Systems* (1978),
matching TA-Lib's `PLUS_DI`.

## See also

- [Indicator-MinusDi](/Indicators/Indicator-MinusDi) — the bearish counterpart.
- [Indicator-PlusDm](/Indicators/Indicator-PlusDm) — the un-normalised numerator.
- [Indicator-Dx](/Indicators/Indicator-Dx) / [Indicator-Adx](/Indicators/Indicator-Adx) — the spread and its smoothed average.
- [All trend indicators](/Indicators-Overview#trend-directional)
