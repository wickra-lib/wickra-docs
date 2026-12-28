# Minus Directional Movement (-DM)

> `MINUS_DM` counts only the bars that a market lost: how far the low was pushed
> below the previous low, when that push was larger than the one upwards.

## Quick reference

| Field | Value |
|-------|-------|
| Family | Trend & Directional |
| Input type | `Candle` (uses `high`, `low`) |
| Output type | `f64` |
| Output range | `>= 0`, in price units |
| Default parameters | `period = 14` in Python |
| Warmup period | `period + 1` |
| Interpretation | Downward ground gained over roughly the last `period` bars. |

## Formula

Two consecutive bars are compared, and only one side can win:

```
up   = high − high_prev
down = low_prev − low
−DM  = down  if (down > up and down > 0)  else 0
```

That gives four cases, of which one counts:

| Bar against the previous one | `−DM` |
|---|---|
| lower low, high not raised by as much | `down` |
| lower low, but the high was raised by more | `0` |
| both sides extended by the same amount | `0` |
| inside bar, or a higher low | `0` |

The winners are added up over the first `period` comparisons and then fade the way
[`PlusDm`](/Indicators/Indicator-PlusDm) describes, by one `period`-th per bar. Both
indicators and [`Adx`](/Indicators/Indicator-Adx) call the same helper,
`directional_movement` in `adx.rs`, so a bar can never count for both sides.

## Parameters

| Name | Type | Default | Valid range | Description | Source |
|------|------|---------|-------------|-------------|--------|
| `period` | `usize` | `14` (Python) | `>= 1` | Bars in the seed, and how slowly an old sell-off fades. | `minus_dm.rs:49` |

## Inputs / Outputs

```rust
use wickra::{Indicator, MinusDm, Candle};
// MinusDm: Input = Candle, Output = f64
const _: fn(&mut MinusDm, Candle) -> Option<f64> = <MinusDm as Indicator>::update;
```

The close is part of the call but not of the result.
[Signatures](/Conventions#signatures): high, low, close.

## Warmup

`period` comparisons need one bar more than that, hence `period + 1`. Until then the
indicator returns `None`, also when every bar so far was a down bar.

## Edge cases

- **A pure uptrend reads exactly `0`.** No low is ever undercut, so nothing is added
  (`up_moves_contribute_zero`).
- **Ties are nobody's.** The comparison is strict: an outside bar that extends the range by
  the same amount on both sides adds nothing to either indicator.
- **Reset.** `dm.reset()` also forgets the previous bar; the next candle is only compared
  with, not counted (`reset_restores_initial_state`).

## Examples

The seven bars contain each of the four cases at least once.

### Rust

```rust
use wickra::{BatchExt, Candle, MinusDm};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let bars = [
        (20.0, 18.0, 19.0),
        (20.0, 17.0, 18.0), // low 1 lower            -> 1
        (22.0, 16.0, 17.0), // outside, up 2 beats 1  -> 0
        (21.0, 14.0, 15.0), // low 2 lower            -> 2, the seed is 1 + 0 + 2
        (20.5, 15.0, 16.0), // inside                 -> 0
        (21.5, 14.0, 15.0), // outside, 1 against 1   -> 0
        (20.0, 11.0, 12.0), // low 3 lower            -> 3
    ];
    let candles: Vec<Candle> = bars
        .iter()
        .map(|&(h, l, c)| Candle::new(c, h, l, c, 1.0, 0).unwrap())
        .collect();
    println!("{:?}", MinusDm::new(3)?.batch(&candles));
    Ok(())
}
```

Output:

```
[None, None, None, Some(3.0), Some(2.0), Some(1.3333333333333335), Some(3.8888888888888893)]
```

The inside bar and the tie leave `3 − 3/3 = 2` and `2 − 2/3 = 1.33`; the last bar takes
another third off and adds its own `3`.

### Python

```python
import numpy as np
import wickra as ta

high  = np.array([20.0, 20.0, 22.0, 21.0, 20.5, 21.5, 20.0])
low   = np.array([18.0, 17.0, 16.0, 14.0, 15.0, 14.0, 11.0])
close = np.array([19.0, 18.0, 17.0, 15.0, 16.0, 15.0, 12.0])
print(np.round(ta.MINUS_DM(3).batch(high, low, close), 4))
```

Output:

```
[   nan    nan    nan 3.     2.     1.3333 3.8889]
```

### Node

```javascript
const ta = require('wickra');
const dm = new ta.MINUS_DM(3);
const bars = [[20, 18, 19], [20, 17, 18], [22, 16, 17], [21, 14, 15], [20.5, 15, 16]];
for (const [h, l, c] of bars) console.log(dm.update(h, l, c));
```

Output:

```
null
null
null
3
2
```

## Interpretation

A rising line says that sellers keep taking new ground; a line that only decays says that
they have stopped, even if the price has not recovered. That makes `MinusDm` useful as a
raw feature or in a ratio of your own. For a reading on a fixed scale divide it by the
true range, which is what [`MinusDi`](/Indicators/Indicator-MinusDi) does.

## Common pitfalls

- **The minus is a name, not a sign.** The value is never negative. Subtract it yourself if
  you want net movement: `PLUS_DM − MINUS_DM`.
- **It grows with the price level.** A share at 500 has larger moves than one at 5; the raw
  sums of the two cannot be ranked against each other.

## References

Wilder defined the count in 1978; [`Adx`](/Indicators/Indicator-Adx) names the book. The
seed and the decay are those of TA-Lib's `MINUS_DM`.

## See also

- [Indicator-PlusDm](/Indicators/Indicator-PlusDm) — the same count for upward ground, and the smoothing.
- [Indicator-MinusDi](/Indicators/Indicator-MinusDi) — this value as a share of the true range.
- [Indicator-Adx](/Indicators/Indicator-Adx) — both sides combined into trend strength.
