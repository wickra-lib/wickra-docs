# Rate of Change Ratio x100 (ROCR100)

> Rate of Change Ratio × 100 (`ROCR100`) — `close / close[period] · 100`, the
> momentum ratio rescaled so an unchanged price reads `100`.

## Quick reference

| Field | Value |
|-------|-------|
| Family | Momentum Oscillators |
| Input type | `f64` (single close) |
| Output type | `f64` |
| Output range | `> 0`; `100` = no change, `> 100` advance, `< 100` decline |
| Default parameters | `period` is required |
| Warmup period | `period + 1` |
| Interpretation | A percent-of-reference momentum: `105` means price is 105% of its value `period` bars ago. |

## Formula

For `t >= period` (after warmup):

```
ROCR100 = (close_t / close_{t-period}) · 100
```

This is [`Rocr`](/Indicators/Indicator-Rocr) scaled by 100, so the flat line moves from `1`
to `100`: `> 100` is an advance, `< 100` a decline. The `× 100` rescaling makes
the series read like a "percent of the reference price" and lines up visually
with percentage-style oscillators. Where the reference price is zero the result
is guarded to `0`.

## Parameters

| Name | Type | Default | Valid range | Description | Source |
|------|------|---------|-------------|-------------|--------|
| `period` | `usize` | `10` (Python) | `>= 1` | How far back the `100 %` price lies. | `rocr100.rs:40` |

## Inputs / Outputs

Source: `rocr100.rs`.

```rust
use wickra::{Indicator, Rocr100};
// Rocr100: Input = f64, Output = f64
const _: fn(&mut Rocr100, f64) -> Option<f64> = <Rocr100 as Indicator>::update;
```

[Signatures](/Conventions#signatures): one price.

## Warmup

`warmup_period()` is `period + 1`, as for the unscaled ratio: the reference close plus the
`period` bars after it.

## Edge cases

- **Zero reference price.** When `close[period] == 0` the division is guarded and
  the output is `0`. The unit test `zero_reference_price_reports_zero` pins this.
- **Constant series.** A flat price returns `100` for every emitted value. The
  unit test `constant_series_yields_one_hundred` pins this.
- **NaN or infinity** [is skipped](/Conventions#invalid-input).
- **Reset.** `r.reset()` clears the price window; no reading is `100` by default, there is
  none until the warmup is over (`reset_clears_state`).

## Examples

### Rust

```rust
use wickra::{BatchExt, Indicator, Rocr100};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut r = Rocr100::new(1)?;
    let out: Vec<Option<f64>> = r.batch(&[10.0, 11.0]);
    println!("{:?}", out);
    Ok(())
}
```

Output:

```
[None, Some(110.00000000000001)]
```

Period 1 over `[10, 11]`: `11 / 10 · 100 = 110`, up to rounding. This matches the
`known_value_is_a_scaled_ratio` unit test in
`crates/wickra-core/src/indicators/rocr100.rs`.

### Python

```python
import numpy as np
import wickra as ta

r = ta.ROCR100(1)
print(np.asarray(r.batch(np.array([10.0, 11.0]))))
```

Output:

```
[ nan 110.]
```

### Node

```javascript
const ta = require('wickra');
const r = new ta.ROCR100(1);
for (const x of [10, 11]) console.log(x, '->', r.update(x));
```

Output:

```
10 -> null
11 -> 110.00000000000001
```

## Interpretation

`Rocr100` is identical in shape to [`Rocr`](/Indicators/Indicator-Rocr) but reads on a
`100`-centred scale, which many traders find more intuitive: `110` is "price is
110% of where it was", `90` is "90%". The `100` line is the flat reference;
crossings mark a return to the lookback price. As with `Rocr`, the scale is
multiplicative and asymmetric — a halving reads `50`, a doubling `200`.

Pick whichever of `Rocp` / `Rocr` / `Rocr100` matches the scale your downstream
logic expects; they carry identical information.

## Common pitfalls

- **Reading it as a percentage change.** `ROCR100` is the *ratio* ×100, not the
  *change* ×100. A +10% move reads `110`, not `10`; the percentage change is
  `ROCR100 − 100` (here `10`), which is [`Roc`](/Indicators/Indicator-Roc).
- **Asymmetry around `100`.** Equal up/down moves are not symmetric on this
  scale (+10% → `110`, −10% → `90`, but the geometric pivot is `100`).

## References

The Rate of Change Ratio ×100 is TA-Lib's `ROCR100` function.

## See also

- [Indicator-Rocr](/Indicators/Indicator-Rocr) — the same ratio centred on `1`.
- [Indicator-Rocp](/Indicators/Indicator-Rocp) — the fractional form.
- [Indicator-Roc](/Indicators/Indicator-Roc) — the percentage-change form (`ROCR100 − 100`).
- [All momentum oscillators](/Indicators-Overview#momentum-oscillators)
