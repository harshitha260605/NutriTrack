const test = require("node:test");
const assert = require("node:assert/strict");
const { getUtcDayRange } = require("../utils/date");

test("returns the UTC boundaries for a valid calendar date", () => {
  const range = getUtcDayRange("2026-12-19");

  assert.equal(range.start.toISOString(), "2026-12-19T00:00:00.000Z");
  assert.equal(range.end.toISOString(), "2026-12-20T00:00:00.000Z");
});

test("rejects invalid and non-date-only input", () => {
  assert.equal(getUtcDayRange("2026-02-30"), null);
  assert.equal(getUtcDayRange("not-a-date"), null);
  assert.equal(getUtcDayRange("2026-12-19T10:00:00Z"), null);
});
