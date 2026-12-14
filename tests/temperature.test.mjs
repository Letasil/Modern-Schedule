import assert from "node:assert/strict";
import { test } from "node:test";
import { adjustTemperature, formatTemperature, readTemperature } from "../src/temperature.ts";

test("temperature input, half-degree editing and localized values agree", () => {
  for (const [input, numeric, de, en] of [
    ["18,5", 18.5, "18,5", "18.5"],
    ["20.0", 20, "20,0", "20.0"],
    ["20.5", 20.5, "20,5", "20.5"],
    ["-2,3", -2.3, "-2,3", "-2.3"],
  ]) {
    assert.equal(readTemperature(input), numeric);
    assert.equal(formatTemperature(numeric, "de"), de);
    assert.equal(formatTemperature(numeric, "en"), en);
  }
  for (const invalid of ["", "NaN", "2e1", "18,55", Infinity, null])
    assert.throws(() => readTemperature(invalid));
  assert.equal(readTemperature(21.375), 21.375);
  assert.equal(formatTemperature(21.375, "de"), "21,375");
  assert.equal(adjustTemperature(20.3, 1, 5, 30), 20.8);
  assert.equal(adjustTemperature(20.8, -1, 5, 30), 20.3);
  assert.equal(adjustTemperature(29.8, 1, 5, 30), 30);
  assert.equal(adjustTemperature(5.2, -1, 5, 30), 5);
});
