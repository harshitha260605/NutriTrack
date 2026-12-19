export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getLocalDayRange(dateString) {
  const start = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(start.getTime()) || getLocalDateString(start) !== dateString) {
    throw new Error("Invalid calendar date");
  }

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return {
    start: start.toISOString(),
    end: end.toISOString()
  };
}
