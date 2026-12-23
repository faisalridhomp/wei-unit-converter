// Exact wei/gwei/ether conversion with BigInt. No floats anywhere:
// a float64 cannot represent 1 wei at ether scale, so every path here
// is string <-> BigInt.

/** Decimal places (powers of 10 above wei) for each named unit. */
export const UNITS = Object.freeze({
  wei: 0,
  kwei: 3,
  babbage: 3,
  mwei: 6,
  lovelace: 6,
  gwei: 9,
  shannon: 9,
  microether: 12,
  szabo: 12,
  milliether: 15,
  finney: 15,
  ether: 18,
  eth: 18,
});

function decimalsOf(unit) {
  if (typeof unit === "number") {
    if (!Number.isInteger(unit) || unit < 0 || unit > 255) {
      throw new RangeError(`decimals must be an integer 0-255, got ${unit}`);
    }
    return unit;
  }
  const key = String(unit).toLowerCase();
  if (!(key in UNITS)) {
    throw new RangeError(
      `unknown unit "${unit}" (known: ${Object.keys(UNITS).join(", ")}, or a decimals number)`,
    );
  }
  return UNITS[key];
}

/**
 * Parse a decimal string in `unit` into wei (BigInt).
 * Rejects exponent notation and any fraction finer than the unit can
 * represent, instead of silently truncating value away.
 */
export function parseUnits(value, unit = "ether") {
  const decimals = decimalsOf(unit);
  if (typeof value !== "string") {
    throw new TypeError("value must be a string (numbers lose precision)");
  }
  const text = value.trim();
  const match = /^(-?)(\d*)(?:\.(\d*))?$/.exec(text);
  if (!match || (match[2] === "" && !match[3])) {
    throw new SyntaxError(`invalid decimal value: "${value}"`);
  }
  const [, sign, whole, fraction = ""] = match;
  if (fraction.length > decimals) {
    throw new RangeError(
      `"${value}" has ${fraction.length} fractional digits but ${unit} ` +
        `supports ${decimals}; refusing to truncate`,
    );
  }
  const digits = (whole || "0") + fraction.padEnd(decimals, "0");
  const wei = BigInt(digits);
  return sign === "-" ? -wei : wei;
}

/** Format wei (BigInt) as a decimal string in `unit`, trailing zeros trimmed. */
export function formatUnits(wei, unit = "ether") {
  const decimals = decimalsOf(unit);
  if (typeof wei !== "bigint") {
    throw new TypeError("wei must be a BigInt");
  }
  const sign = wei < 0n ? "-" : "";
  const digits = (wei < 0n ? -wei : wei).toString().padStart(decimals + 1, "0");
  if (decimals === 0) return sign + digits;
  const whole = digits.slice(0, -decimals);
  const fraction = digits.slice(-decimals).replace(/0+$/, "");
  return sign + whole + (fraction ? `.${fraction}` : ".0");
}

/** Convert a decimal string from one unit to another, exactly. */
export function convert(value, fromUnit, toUnit) {
  return formatUnits(parseUnits(value, fromUnit), toUnit);
}

export const parseEther = (value) => parseUnits(value, "ether");
export const formatEther = (wei) => formatUnits(wei, "ether");
export const parseGwei = (value) => parseUnits(value, "gwei");
export const formatGwei = (wei) => formatUnits(wei, "gwei");
