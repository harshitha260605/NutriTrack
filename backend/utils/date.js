const getDateRange = (startValue, endValue) => {
  if (typeof startValue !== "string" || typeof endValue !== "string") {
    return null;
  }

  const start = new Date(startValue);
  const end = new Date(endValue);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start.toISOString() !== startValue ||
    end.toISOString() !== endValue
  ) {
    return null;
  }

  const duration = end.getTime() - start.getTime();
  const oneDay = 24 * 60 * 60 * 1000;

  if (duration < 22 * 60 * 60 * 1000 || duration > 26 * 60 * 60 * 1000) {
    return null;
  }

  return { start, end };
};

module.exports = { getDateRange };
