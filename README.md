# wei-unit-converter

Exact wei / gwei / ether conversion with **BigInt — zero dependencies**,
Node.js >= 18, library + CLI.

Floats cannot represent wei amounts (`Number(10n**18n + 1n)` already
loses the 1), so every conversion here is string <-> BigInt. Input
finer than the target unit can represent is **rejected, not truncated**.

## Usage

```console
$ node src/cli.js 1.5 ether wei
1500000000000000000
$ node src/cli.js 123456789 wei gwei
0.123456789
$ node src/cli.js 30 gwei ether
0.00000003
$ node src/cli.js 2.5 6 wei        # a bare number = that many decimals (USDC-style)
2500000
```

Units: `wei`, `kwei`/`babbage`, `mwei`/`lovelace`, `gwei`/`shannon`,
`microether`/`szabo`, `milliether`/`finney`, `ether`/`eth` — or any
decimals count 0-255 for token amounts.

As a library:

```js
import { parseEther, formatEther, convert } from "./src/index.js";

parseEther("1.5");            // 1500000000000000000n
formatEther(1n);              // "0.000000000000000001"
convert("30", "gwei", "wei"); // "30000000000"
```

## Test

```console
$ npm test        # node --test, 6 tests
```

Covers exact values at uint256 scale, round-trips, aliases, raw
decimals, negatives, and rejection of lossy/malformed input
(`parseUnits("0.0000000001", "gwei")` throws instead of truncating).

## Limitations

- Exponent notation (`1e18`) is rejected on purpose — write it out.
- Values must be strings in the library API; JS numbers are refused
  because they have usually already lost precision.
- Formatting keeps one fractional digit minimum (`"1.0"`, ethers-style).

## License

MIT
