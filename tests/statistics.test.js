import test from "node:test";
import assert from "node:assert/strict";
import {
  validateRound,
  normalizeRound,
  roundStatistics,
  recentStatistics,
  formatPercent
} from "../src/statistics.js";

function validRound(overrides = {}) {
  return {
    date: "2026-11-20",
    courseName: "Test Course",
    holeCount: "18",
    fairwaysHit: "7",
    fairwayOpportunities: "14",
    girCount: "10",
    totalPutts: "32",
    shortPuttsMissed: "3",
    ...overrides
  };
}

test("accepts a valid round and does not cap short putts", () => {
  const values = validRound({
    shortPuttsMissed: "24",
    holeCount: "9",
    fairwayOpportunities: "7",
    girCount: "4"
  });
  assert.deepEqual(validateRound(values), {});
  assert.equal(normalizeRound(values, "round-1").shortPuttsMissed, 24);
});

test("rejects missing required fields", () => {
  const errors = validateRound(validRound({
    date: "",
    courseName: " ",
    holeCount: "",
    fairwaysHit: ""
  }));
  assert.ok(errors.date);
  assert.ok(errors.courseName);
  assert.ok(errors.holeCount);
  assert.ok(errors.fairwaysHit);
});

test("rejects invalid required and relational values", () => {
  const errors = validateRound(validRound({
    courseName: " ",
    holeCount: "18",
    fairwaysHit: "15",
    fairwayOpportunities: "14",
    girCount: "19"
  }));
  assert.ok(errors.courseName);
  assert.ok(errors.fairwaysHit);
  assert.ok(validateRound(validRound({ fairwayOpportunities: "19" })).fairwayOpportunities);
  assert.ok(errors.girCount);
  assert.ok(validateRound(validRound({ shortPuttsMissed: "33" })).shortPuttsMissed);
  assert.ok(validateRound(validRound({ holeCount: "0" })).holeCount);
  assert.ok(validateRound(validRound({ holeCount: "12" })).holeCount);
});

test("rejects negative and decimal count values", () => {
  const negative = validateRound(validRound({ fairwaysHit: "-1" }));
  const decimal = validateRound(validRound({ totalPutts: "31.5" }));
  const exponent = validateRound(validRound({ girCount: "1e1" }));

  assert.ok(negative.fairwaysHit);
  assert.ok(decimal.totalPutts);
  assert.ok(exponent.girCount);
});

test("accepts standard 9- and 18-hole rounds only", () => {
  assert.deepEqual(validateRound(validRound({
    holeCount: "9",
    fairwayOpportunities: "7",
    girCount: "4"
  })), {});
  assert.deepEqual(validateRound(validRound({ holeCount: "18" })), {});
  assert.ok(validateRound(validRound({ holeCount: "12" })).holeCount);
});

test("uses entered fairway denominator and normalized putts", () => {
  const round = normalizeRound(validRound({
    holeCount: "9",
    fairwaysHit: "3",
    fairwayOpportunities: "5",
    girCount: "4",
    totalPutts: "17"
  }), "round-1");
  const stats = roundStatistics(round);
  assert.equal(stats.fairwayRate, 0.6);
  assert.equal(stats.girRate, 4 / 9);
  assert.equal(stats.puttsPerHole, 17 / 9);
});

test("combines recent rates instead of averaging percentages", () => {
  const nine = normalizeRound(validRound({
    holeCount: "9",
    fairwaysHit: "3",
    fairwayOpportunities: "5",
    girCount: "4",
    totalPutts: "17"
  }));
  const eighteen = normalizeRound(validRound({
    holeCount: "18",
    fairwaysHit: "7",
    fairwayOpportunities: "14",
    girCount: "10",
    totalPutts: "32"
  }));
  const stats = recentStatistics([nine, eighteen]);
  assert.equal(stats.fairwayRate, 10 / 19);
  assert.equal(stats.girRate, 14 / 27);
  assert.equal(stats.puttsPerHole, 49 / 27);
});

test("shows a zero-opportunity fairway rate as N/A", () => {
  const round = normalizeRound(validRound({
    fairwaysHit: "0",
    fairwayOpportunities: "0"
  }));
  assert.equal(roundStatistics(round).fairwayRate, null);
  assert.equal(formatPercent(null), "N/A");
});
