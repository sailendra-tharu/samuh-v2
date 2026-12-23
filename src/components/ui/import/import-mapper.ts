import type { ColumnDef } from "@tanstack/react-table";

export type ImportTemplate = Record<string, unknown>;

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function mapCsvHeaderToField<T>(
  header: string,
  fields: string[],
  columns: ColumnDef<T, unknown>[],
): string | undefined {
  const directMatch = fields.find((field) => normalize(field) === header);
  if (directMatch) return directMatch;

  const columnMatch = columns.find((column) => {
    if (!("accessorKey" in column) || typeof column.accessorKey !== "string") return false;
    const accessor = normalize(column.accessorKey);
    const label = typeof column.header === "string" ? normalize(column.header) : "";
    return accessor === header || label === header;
  });

  return columnMatch && "accessorKey" in columnMatch && typeof columnMatch.accessorKey === "string"
    ? columnMatch.accessorKey
    : undefined;
}

export function mapCsvRows<T>(
  csvRows: string[][],
  columns: ColumnDef<T, unknown>[],
  template: ImportTemplate,
): { rows: T[]; matchedHeaders: boolean } {
  const [headerRow, ...dataRows] = csvRows;
  if (!headerRow) return { rows: [], matchedHeaders: false };

  const fields = Object.keys(template);
  const fieldHeaders = headerRow.map((header) =>
    mapCsvHeaderToField(normalize(header), fields, columns),
  );
  if (!fieldHeaders.some(Boolean)) return { rows: [], matchedHeaders: false };

  const rows = dataRows
    .filter((values) => values.some((value) => value.trim() !== ""))
    .map((values, rowIndex) => {
      const record: ImportTemplate = { ...template };
      fieldHeaders.forEach((field, columnIndex) => {
        if (
          !field ||
          field === "serial" ||
          field === "actions" ||
          values[columnIndex] === undefined
        ) {
          return;
        }

        const rawValue = values[columnIndex];
        const currentValue = template[field];
        if (typeof currentValue === "number") {
          const parsed = Number(rawValue);
          record[field] = rawValue.trim() === "" || !Number.isFinite(parsed) ? 0 : parsed;
        } else if (typeof currentValue === "boolean") {
          record[field] = /^(true|yes|1)$/i.test(rawValue.trim());
        } else {
          record[field] = rawValue;
        }
      });

      if ("id" in record && !record.id) {
        record.id = `import-${Date.now()}-${rowIndex}`;
      }
      return record as T;
    });

  return { rows, matchedHeaders: true };
}

export function mapPdfRecords<T>(
  records: Record<string, string>[],
  template: ImportTemplate,
  makeGeneratedId: (rowIndex: number) => string,
): T[] {
  return records.map((record, rowIndex) => {
    const parsed: ImportTemplate = Object.fromEntries(
      Object.entries(template).map(([field, value]) => [
        field,
        typeof value === "number" ? 0 : value,
      ]),
    );
    for (const [field, rawValue] of Object.entries(record)) {
      if (field === "id" && !rawValue) continue;
      const currentValue = template[field];
      if (typeof currentValue === "number") {
        const numeric = Number(rawValue.replace(/,/g, "").replace(/[^\d.-]/g, ""));
        parsed[field] = Number.isFinite(numeric) ? numeric : 0;
      } else if (typeof currentValue === "boolean") {
        parsed[field] = /^(yes|true|1)$/i.test(rawValue.trim());
      } else if (field in template) {
        parsed[field] = rawValue.trim();
      }
    }

    if ("id" in parsed && !record.id) parsed.id = makeGeneratedId(rowIndex);
    return parsed as T;
  });
}
