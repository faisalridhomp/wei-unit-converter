import { test } from "node:test";
import assert from "node:assert/strict";
import { parseUnits, formatUnits, convert, parseEther, formatEther } from "../src/index.js";

test("ether <-> wei exact values", () => {
  assert.equal(parseEther("1"), 10n ** 18n);
  assert.equal(parseEther("1.5"), 1500000000000000000n);
  assert.equal(parseEther("0.000000000000000001"), 1n);
  assert.equal(formatEther(10n ** 18n), "1.0");
  assert.equal(formatEther(1n), "0.000000000000000001");
  assert.equal(formatEther(0n), "0.0");
});

test("gwei is 10^9 wei (gas price scale)", () => {
  assert.equal(parseUnits("30", "gwei"), 30000000000n);
  assert.equal(formatUnits(30000000000n, "gwei"), "30.0");
  assert.equal(convert("0.00000003", "ether", "gwei"), "30.0");
});

test("round trip at full uint256 scale stays exact", () => {
  const max = 2n ** 256n - 1n;
  assert.equal(parseEther(formatEther(max)), max);
  // 1 wei above a float64-exact ether amount: floats would drop this.
  assert.equal(parseEther("9007199254740993.000000000000000001"), 9007199254740993n * 10n ** 18n + 1n);
});

test("aliases and raw decimals (USDC-style 6)", () => {
  assert.equal(parseUnits("1", "eth"), parseUnits("1", "ether"));
  assert.equal(parseUnits("2.5", 6), 2500000n);
  assert.equal(formatUnits(2500000n, 6), "2.5");
  assert.equal(convert("123456789", "wei", "gwei"), "0.123456789");
});

test("negative values round-trip", () => {
  assert.equal(parseEther("-1.25"), -1250000000000000000n);
  assert.equal(formatEther(-1250000000000000000n), "-1.25");
});

test("rejects lossy or malformed input instead of truncating", () => {
  assert.throws(() => parseUnits("0.0000000001", "gwei"), /refusing to truncate/);
  assert.throws(() => parseUnits("1e18", "wei"), SyntaxError);
  assert.throws(() => parseUnits("1.2.3", "ether"), SyntaxError);
  assert.throws(() => parseUnits("", "ether"), SyntaxError);
  assert.throws(() => parseUnits(1.5, "ether"), TypeError);
  assert.throws(() => parseUnits("1", "satoshi"), RangeError);
  assert.throws(() => formatUnits(100, "ether"), TypeError);
});
