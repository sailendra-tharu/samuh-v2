export type ImportValidationResult<T> = {
  rows: T[];
  errors: string[];
};

export type ImportValidationOptions<T> = {
  requiredFields?: string[];
  validateRow?: (row: T) => string | undefined;
};

/** Validate records and remove duplicates using the same stable row identity as the table. */
export function validateImportedRows<T>(
  rows: T[],
  getRowId: (row: T) => string | number,
  { requiredFields = [], validateRow }: ImportValidationOptions<T> = {},
): ImportValidationResult<T> {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  const validRows: T[] = [];

  for (const [index, row] of rows.entries()) {
    const values = row as Record<string, unknown>;
    const hasData = Object.entries(values).some(([field, value]) => {
      if (field === "id" || field.startsWith("_")) return false;
      if (typeof value === "number") return Number.isFinite(value) && value !== 0;
      if (typeof value === "boolean") return value;
      return value !== null && value !== undefined && String(value).trim() !== "";
    });

    if (!hasData) {
      errors.push(`Row ${index + 1} has no importable values.`);
      continue;
    }

    const missingFields = requiredFields.filter((field) => {
      const value = values[field];
      return value === null || value === undefined || String(value).trim() === "";
    });
    if (missingFields.length > 0) {
      errors.push(`Row ${index + 1} is missing: ${missingFields.join(", ")}.`);
      continue;
    }

    const ruleError = validateRow?.(row);
    if (ruleError) {
      errors.push(`Row ${index + 1}: ${ruleError}`);
      continue;
    }

    const id = String(getRowId(row));
    if (seenIds.has(id)) {
      errors.push(`Duplicate record ID "${id}" was skipped.`);
      continue;
    }

    seenIds.add(id);
    validRows.push(row);
  }

  return { rows: validRows, errors };
}
