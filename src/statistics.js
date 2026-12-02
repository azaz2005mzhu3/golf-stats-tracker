export function isInteger(value) {
  return /^\d+$/.test(String(value));
}

export function validateRound(values) {
  const errors = {};
  if (!values.date) errors.date = "Choose a date.";
  if (!values.courseName?.trim()) errors.courseName = "Enter a course name.";

  const integerFields = [
    "holeCount",
    "fairwaysHit",
    "fairwayOpportunities",
    "girCount",
    "totalPutts",
    "shortPuttsMissed"
  ];

  for (const field of integerFields) {
    const raw = values[field];
    if (raw === "" || raw === null || raw === undefined) {
      errors[field] = "Enter a whole number.";
    } else if (!isInteger(raw)) {
      errors[field] = "Use a whole number.";
    }
  }

  if (!errors.holeCount && ![9, 18].includes(Number(values.holeCount))) {
    errors.holeCount = "Hole count must be 9 or 18.";
  }

  for (const field of integerFields) {
    if (field !== "holeCount" && !errors[field] && Number(values[field]) < 0) {
      errors[field] = "Must be zero or greater.";
    }
  }

  if (!errors.fairwayOpportunities && !errors.holeCount &&
      Number(values.fairwayOpportunities) > Number(values.holeCount)) {
    errors.fairwayOpportunities = "Fairway opportunities cannot exceed hole count.";
  }
  if (!errors.shortPuttsMissed && !errors.totalPutts &&
      Number(values.shortPuttsMissed) > Number(values.totalPutts)) {
    errors.shortPuttsMissed = "Missed putts cannot exceed total putts.";
  }
  if (!errors.girCount && !errors.holeCount && Number(values.girCount) > Number(values.holeCount)) {
    errors.girCount = "GIR cannot exceed hole count.";
  }
  if (!errors.fairwaysHit && !errors.fairwayOpportunities &&
      Number(values.fairwaysHit) > Number(values.fairwayOpportunities)) {
    errors.fairwaysHit = "Fairways hit cannot exceed applicable opportunities.";
  }
  return errors;
}

export function normalizeRound(values, id) {
  return {
    id: id || (globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`),
    date: values.date,
    courseName: values.courseName.trim(),
    holeCount: Number(values.holeCount),
    fairwaysHit: Number(values.fairwaysHit),
    fairwayOpportunities: Number(values.fairwayOpportunities),
    girCount: Number(values.girCount),
    totalPutts: Number(values.totalPutts),
    shortPuttsMissed: Number(values.shortPuttsMissed)
  };
}

export function roundStatistics(round) {
  return {
    fairwayRate: round.fairwayOpportunities > 0
      ? round.fairwaysHit / round.fairwayOpportunities
      : null,
    girRate: round.girCount / round.holeCount,
    puttsPerHole: round.totalPutts / round.holeCount
  };
}

export function recentStatistics(rounds) {
  const totals = rounds.reduce((sum, round) => ({
    fairwaysHit: sum.fairwaysHit + round.fairwaysHit,
    fairwayOpportunities: sum.fairwayOpportunities + round.fairwayOpportunities,
    girCount: sum.girCount + round.girCount,
    holeCount: sum.holeCount + round.holeCount,
    totalPutts: sum.totalPutts + round.totalPutts,
    shortPuttsMissed: sum.shortPuttsMissed + round.shortPuttsMissed
  }), {
    fairwaysHit: 0,
    fairwayOpportunities: 0,
    girCount: 0,
    holeCount: 0,
    totalPutts: 0,
    shortPuttsMissed: 0
  });

  return {
    fairwayRate: totals.fairwayOpportunities > 0
      ? totals.fairwaysHit / totals.fairwayOpportunities
      : null,
    girRate: totals.holeCount > 0 ? totals.girCount / totals.holeCount : null,
    puttsPerHole: totals.holeCount > 0 ? totals.totalPutts / totals.holeCount : null,
    shortPuttsMissed: totals.shortPuttsMissed
  };
}

export function formatPercent(value) {
  return value === null ? "N/A" : `${(value * 100).toFixed(1)}%`;
}
