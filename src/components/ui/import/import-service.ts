import type { ColumnDef } from "@tanstack/react-table";

import { readCsvFile } from "@/components/ui/import/csv-importer";
import {
  mapCsvRows,
  mapPdfRecords,
  type ImportTemplate,
} from "@/components/ui/import/import-mapper";
import {
  validateImportedRows,
  type ImportValidationOptions,
} from "@/components/ui/import/import-validator";
import { parsePdfFile } from "@/components/ui/import/pdf-importer";

export type ImportFileOptions<T> = {
  file: File;
  currentRows: T[];
  columns: ColumnDef<T, unknown>[];
  getRowId: (row: T) => string | number;
  getTemplate: () => ImportTemplate;
  validation?: ImportValidationOptions<T>;
  onImport?: (previousRows: T[], importedRows: T[]) => void | Promise<void>;
  onImported: (rows: T[], clearFilters: boolean) => void;
};

export class ImportFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImportFileError";
  }
}

function getPdfIdPrefix(template: ImportTemplate): string {
  return "status" in template || "principal" in template ? "LN" : "SAV";
}

/** Parse, map, validate, and commit one selected file through the app callbacks. */
export async function importFile<T>(options: ImportFileOptions<T>): Promise<string> {
  const { file, currentRows, columns, getRowId, getTemplate, validation, onImport, onImported } =
    options;
  const extension = file.name.toLowerCase().split(".").pop();
  const template = getTemplate();
  let parsedRows: T[];
  let clearFilters = false;

  if (extension === "csv") {
    const csvRows = await readCsvFile(file);
    if (csvRows.length < 2) throw new ImportFileError("The CSV file has no data rows.");

    const result = mapCsvRows(csvRows, columns, template);
    if (!result.matchedHeaders) {
      throw new ImportFileError("CSV headers do not match this table's columns.");
    }
    parsedRows = result.rows;
  } else if (extension === "pdf") {
    const records = await parsePdfFile(file);
    const prefix = getPdfIdPrefix(template);
    parsedRows = mapPdfRecords(
      records,
      template,
      (rowIndex) => `${prefix}-${Date.now()}-${rowIndex}`,
    );
    clearFilters = true;
  } else {
    throw new ImportFileError("Choose a CSV or PDF file to import.");
  }

  const validationResult = validateImportedRows(parsedRows, getRowId, validation);
  if (validationResult.rows.length === 0) {
    const details = validationResult.errors.slice(0, 3).join(" ");
    const message =
      extension === "pdf"
        ? `No valid records found in this PDF. Check that it contains selectable text and recognizable columns. ${details}`.trim()
        : `The CSV file contains no valid data rows. ${details}`.trim();
    throw new ImportFileError(message);
  }

  await onImport?.(currentRows, validationResult.rows);
  onImported(validationResult.rows, clearFilters);

  const importedCount = validationResult.rows.length;
  const skippedCount = parsedRows.length - importedCount;
  const message =
    extension === "pdf"
      ? `Successfully imported ${importedCount} records${skippedCount ? `; skipped ${skippedCount} invalid or duplicate rows` : ""}.`
      : `Imported ${importedCount} row${importedCount === 1 ? "" : "s"}${skippedCount ? `; skipped ${skippedCount} invalid or duplicate rows` : ""}.`;

  return message;
}
