# Median Price (MEDPRICE)

> Median Price — the bar's `(high + low) / 2`, the midpoint of its range.

## Quick reference

| Field | Value |
|-------|-------|
| Family | Price Statistics |
| Input type | `Candle` (uses `high`, `low`) |
| Output type | `f64` |
| Output range | unbounded (price scale) |
| Default parameters | none (no parameters) |
| Warmup period | `1` |
| Interpretation | The midpoint of the bar's range, ignoring open and close. |

## Formula

```
MedianPrice = (high + low) / 2
```

The median price is the centre of the bar's range — it discards where the bar
opened and closed entirely. It is the price series Bill Williams'
[`AwesomeOscillator`](/Indicators/Indicator-AwesomeOscillator) is built on,
and a useful close substitute when the close is noisy relative to the range.

## Parameters

None. For the middle of a longer stretch use
[`MidPrice`](/Indicators/Indicator-MidPrice), which has a window.

## Inputs / Outputs

From `crates/wickra-core/src/indicators/median_price.rs`:

```rust
use wickra::{Indicator, MedianPrice, Candle};
// MedianPrice: Input = Candle, Output = f64
const _: fn(&mut MedianPrice, Candle) -> Option<f64> = <MedianPrice as Indicator>::update;
```

[Signatures](/Conventions#signatures): high, low.

## Warmup

`warmup_period()` is `1`. Every bar has a high and a low, so every bar has a midpoint.

## Edge cases

- **Reset.** `mp.reset()` only clears the `is_ready` flag; there is no
  rolling state to discard.

## Examples

### Rust

```rust
use wickra::{Candle, Indicator, MedianPrice};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut mp = MedianPrice::new();
    let v = mp.update(Candle::new(10.0, 12.0, 8.0, 11.0, 1.0, 0)?);
    println!("{:?}", v);
    Ok(())
}
```

Output:

```
Some(10.0)
```

`(12 + 8) / 2 = 10`. This matches the `reference_value` test in
`crates/wickra-core/src/indicators/median_price.rs`.

### Python

```python
import numpy as np
import wickra as ta

mp = ta.MedianPrice()
print(mp.batch(np.array([12.0]), np.array([8.0])))
```

Output:

```
[10.]
```

### Node

```javascript
const ta = require('wickra');
const mp = new ta.MedianPrice();
console.log(mp.batch([12], [8]));
```

Output:

```
[ 10 ]
```

## Interpretation

The median price is the most range-centric of the three transforms — it is
blind to the close. Use it when the question is "where did this bar trade?"
rather than "where did it settle?", or as the input to a Bill Williams setup.

## Common pitfalls

- **Expecting the close to matter.** It does not — by definition the median
  price ignores both the open and the close.

## References

The Median Price; the `(H + L) / 2` definition is standard (TA-Lib's
`MEDPRICE`).

## See also

- [Indicator-TypicalPrice](/Indicators/Indicator-TypicalPrice) — `(H + L + C) / 3`.
- [Indicator-WeightedClose](/Indicators/Indicator-WeightedClose) — this midpoint, pulled halfway to the close.
- [All price statistics](/Indicators-Overview#price-statistics)
