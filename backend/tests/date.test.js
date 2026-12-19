const test = require("node:test");
const assert = require("node:assert/strict");
const { getDateRange } = require("../utils/date");

test("accepts a valid client-local calendar-day range", () => {
  const range = getDateRange(
    "2026-12-18T18:30:00.000Z",
    "2026-12-19T18:30:00.000Z"
  );

  assert.equal(range.start.toISOString(), "2026-12-18T18:30:00.000Z");
  assert.equal(range.end.toISOString(), "2026-12-19T18:30:00.000Z");
});

test("accepts a daylight-saving calendar day with a valid duration", () => {
  const range = getDateRange(
    "2026-03-08T05:00:00.000Z",
    "2026-03-09T04:00:00.000Z"
  );

  assert.equal(range.end.getTime() - range.start.getTime(), 23 * 60 * 60 * 1000);
});

test("rejects invalid timestamps and unreasonable ranges", () => {
  assert.equal(getDateRange("not-a-date", "2026-12-19T18:30:00.000Z"), null);
  assert.equal(
    getDateRange("2026-12-18T18:30:00.000Z", "2026-12-19T18:30:00Z"),
    null
  );
  assert.equal(
    getDateRange("2026-12-18T00:00:00.000Z", "2026-12-20T00:00:00.000Z"),
    null
  );
});
