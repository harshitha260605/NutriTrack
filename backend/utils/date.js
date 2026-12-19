const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const getUtcDayRange = (value) => {
  const input = value || new Date().toISOString().slice(0, 10);

  if (typeof input !== "string" || !DATE_ONLY_PATTERN.test(input)) {
    return null;
  }

  const start = new Date(`${input}T00:00:00.000Z`);
  if (
    Number.isNaN(start.getTime()) ||
    start.toISOString().slice(0, 10) !== input
  ) {
    return null;
  }

  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  return { start, end };
};

module.exports = { getUtcDayRange };
