#!/usr/bin/env node
import { convert, UNITS } from "./index.js";

const [value, from, to] = process.argv.slice(2);

if (!value || !from || !to || value === "--help" || value === "-h") {
  console.error("usage: wei-unit-converter <value> <from-unit> <to-unit>");
  console.error(`units: ${Object.keys(UNITS).join(", ")} (or a decimals number, e.g. 6 for USDC)`);
  console.error("example: wei-unit-converter 1.5 ether wei");
  process.exit(value === "--help" || value === "-h" ? 0 : 1);
}

// A bare number as a unit means that many decimals (e.g. 6, 18).
const unit = (u) => (/^\d+$/.test(u) ? Number(u) : u);

try {
  console.log(convert(value, unit(from), unit(to)));
} catch (err) {
  console.error(`error: ${err.message}`);
  process.exit(1);
}
