export function getLocalDateInputValue(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function displayDateValue(value: string): string {
  const dateOnly = value
    .replace(/\bSAV-\d+\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!dateOnly) return "—";

  // API timestamps such as 2026-12-19T18:15:00.000Z should not overflow
  // fixed-width table columns; retain the calendar date without timezone shifts.
  const isoDate = dateOnly.match(/^(\d{4}-\d{2}-\d{2})T/);
  return isoDate?.[1] ?? dateOnly;
}
