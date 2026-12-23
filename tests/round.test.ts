import { test } from "vitest";
import assert from "node:assert/strict";
import { nearestRoundDenominator } from "../src/round.ts";

test("nearest round denominator snaps in log space", () => {
  assert.equal(nearestRoundDenominator(25000), 25000);
  assert.equal(nearestRoundDenominator(23000), 25000);
  assert.equal(nearestRoundDenominator(19000), 20000);
  assert.equal(nearestRoundDenominator(900), 1000);
  assert.equal(nearestRoundDenominator(60000000), 50000000);
  assert.throws(() => nearestRoundDenominator(0), RangeError);
});
