# Candle Body Size Percent (BodySizePct)

> The absolute candle body as a fraction of the bar range:
> `|close − open| / (high − low)` — the unsigned "body fill" of the bar.

## Quick reference

| Field | Value |
|-------|-------|
| Family | Price Statistics |
| Input type | `Candle` |
| Output type | `f64` |
| Output range | `[0, 1]` |
| Default parameters | none (stateless per-bar transform) |
| Warmup period | `1` |
| Interpretation | `1` = full-bodied marubozu (no wicks); `0` = doji (open == close). |

## Formula

```
BodySizePct = |close − open| / (high − low)
```

The unsigned magnitude companion to [BalanceOfPower](/Indicators/Indicator-BalanceOfPower):
where BoP keeps the direction, this keeps only the conviction — exactly what
candlestick body/range filters key on. A zero-range bar carries no information
and yields `0`.

Source: `crates/wickra-core/src/indicators/body_size_pct.rs`.

## Parameters

None. The constructor is `BodySizePct::new()`.

## Inputs / Outputs

From `crates/wickra-core/src/indicators/body_size_pct.rs`:

```rust
use wickra::{BodySizePct, Candle, Indicator};
// BodySizePct: Input = Candle, Output = f64
const _: fn(&mut BodySizePct, Candle) -> Option<f64> = <BodySizePct as Indicator>::update;
```

Node `update(open, high, low, close)` / `batch(open[], high[], low[], close[])`;
Python `update(candle)` / `batch(open, high, low, close)` → `array.array('d')`.

## Warmup

`warmup_period() == 1`; the unit test `emits_from_first_candle` pins it.

## Edge cases

- **Reference value.** `|12 − 10| / (14 − 10) = 0.5`; pinned by `reference_value`.
- **Marubozu.** Open == low and close == high gives a full body `1`; pinned by
  `marubozu_is_one`.
- **Doji.** Open == close gives body `0`; pinned by `doji_is_zero`.
- **Direction-independence.** A red and green bar of equal body read identically;
  pinned by `unsigned_regardless_of_direction`.
- **Zero-range bar.** `high == low` yields `0`; pinned by `zero_range_bar_yields_zero`.
- **Bounds.** Output is always in `[0, 1]`; pinned by `stays_within_unit_range`.

## Examples

### Rust

```rust
use wickra::{BodySizePct, Candle, Indicator};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut bsp = BodySizePct::new();
    let c = Candle::new(10.0, 14.0, 10.0, 12.0, 10.0, 0)?;
    println!("{:?}", bsp.update(c));
    Ok(())
}
```

Output:

```
Some(0.5)
```

### Python

```python
import wickra as ta

bsp = ta.BodySizePct()
print(bsp.batch([10.0], [14.0], [10.0], [12.0]))
```

Output:

```
[0.5]
```

### Node

```javascript
const ta = require('wickra');
const bsp = new ta.BodySizePct();
console.log(bsp.update(10, 14, 10, 12));
```

Output:

```
0.5
```

## Interpretation

`BodySizePct` quantifies bar conviction: values near `1` are decisive marubozu
bars, values near `0` are indecisive dojis. It is the numeric backbone of many
candlestick-pattern filters (e.g. "body fills at least 60% of the range"). Pair
with [WickRatio](/Indicators/Indicator-WickRatio) (which side the wicks fall on) for a full
geometric description of a bar.

## Common pitfalls

- **Unsigned.** This drops direction. Use [CloseVsOpen](/Indicators/Indicator-CloseVsOpen)
  or [BalanceOfPower](/Indicators/Indicator-BalanceOfPower) when you need the sign.

## References

A standard candlestick body/range ratio; Nison (1991) for body interpretation.

## How it differs from WickRatio and Balance of Power

Take one bar, `open 100, high 110, low 95, close 108` (range 15), and its
mirror image with open and close swapped (`open 108, close 100`):

| Indicator | Formula | Up bar | Mirrored down bar |
|---|---|---|---|
| [BodySizePct](/Indicators/Indicator-BodySizePct) | `\|close − open\| / (high − low)` | `0.533` | `0.533` |
| [BalanceOfPower](/Indicators/Indicator-BalanceOfPower) | `(close − open) / (high − low)` | `+0.533` | `−0.533` |
| [WickRatio](/Indicators/Indicator-WickRatio) | `(upper wick − lower wick) / (high − low)` | `−0.200` | `−0.200` |

BodySizePct answers *how much of the bar is body*, and nothing else: both bars
score the same `0.533`, because the sign of the move is dropped on purpose.
Balance of Power keeps exactly that sign. WickRatio looks at the part BodySizePct
ignores — the shadows — and asks on which side they fall: here the longer lower
shadow (`5` against `2`) gives `−0.2` on both bars, whatever the body's colour.

Use BodySizePct as a conviction filter ("only take bars whose body fills more
than 60 % of the range"), Balance of Power when the direction of that conviction
matters, and WickRatio when the question is where price was rejected.

## See also

- [Indicator-BalanceOfPower](/Indicators/Indicator-BalanceOfPower) — the signed version.
- [Indicator-WickRatio](/Indicators/Indicator-WickRatio) — shadow imbalance.
- [Indicators-Overview](/Indicators-Overview) — the full taxonomy.
