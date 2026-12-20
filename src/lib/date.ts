export function displayDateValue(value: string): string {
  const dateOnly = value
    .replace(/\bSAV-\d+\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  return dateOnly || "—";
}
