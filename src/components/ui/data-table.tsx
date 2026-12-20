
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
  Download,
  Upload,
} from "lucide-react";

import autoTable from "jspdf-autotable";
import { jsPDF } from "jspdf";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/button";
import DebouncedInput from "@/components/debouncedInput";
import { Select } from "@/components/ui/select";
import { Input } from "./input";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

type DataTableColumnMeta = {
  className?: string;
};

type DataTableColumn<TData> = ColumnDef<TData, unknown>;

type DataTableProps<T> = {
  data: T[];
  onDataChange?: (rows: T[]) => void;

  // Called before replacing the current records with newly imported records.
  // Use this to archive the previous current records.
  onImport?: (
    previousCurrentRecords: T[],
    newRecords: T[]
  ) => void | Promise<void>;

  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string | number;
  searchKeys?: (keyof T)[];
  searchPlaceholder?: string;
  emptyMessage?: string;
  tableClassName?: string;
  initialPageSize?: number;
  toolbarAction?: ReactNode;
  showImport?: boolean;
  onRowClick?: (row: T) => void;
};

const normalize = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, "");
const EMPTY_SEARCH_KEYS: never[] = [];

function extractDateFromText(value: string): string {
  const datePattern = /\b(?:\d{4}[/-]\d{1,2}[/-]\d{1,2}|\d{1,2}[./-]\d{1,2}[./-]\d{4}|\d{1,2}[\s/-]+[A-Za-z]{3,9}[\s/-]+\d{4}|[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4})\b/;
  return value.match(datePattern)?.[0] ?? "";
}

/**
 * CSV parser supporting:
 * - Commas inside quoted values
 * - Escaped quotes
 * - Newlines inside quoted values
 * - Windows and Unix line endings
 */
function parseCsv(input: string): string[][] {
  const rows: string[][] = [];

  let row: string[] = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    const next = input[i + 1];

    if (char === '"' && insideQuotes && next === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      row.push(value.trim());
      value = "";
    } else if (
      (char === "\n" || char === "\r") &&
      !insideQuotes
    ) {
      if (char === "\r" && next === "\n") {
        i++;
      }

      row.push(value.trim());

      if (row.some((cell) => cell !== "")) {
        rows.push(row);
      }

      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value.trim());

  if (row.some((cell) => cell !== "")) {
    rows.push(row);
  }

  return rows;
}

function DataTable<T>({
  data,
  columns,
  getRowId,
  onDataChange,
  onImport,
  searchKeys = EMPTY_SEARCH_KEYS,
  searchPlaceholder = "Search...",
  emptyMessage = "No results found.",
  tableClassName,
  initialPageSize = 10,
  toolbarAction,
  showImport = true,
  onRowClick,
}: DataTableProps<T>) {
  const [tableData, setTableData] = useState<T[]>(data);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [importMessage, setImportMessage] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  });

  // Keep local table data synchronized with the parent.
  useEffect(() => {
    setTableData(data);
  }, [data]);

  // Reset pagination when data changes.
  useEffect(() => {
    setPagination((current) => ({
      ...current,
      pageIndex: 0,
    }));
  }, [tableData.length]);

  // Search and filtering.
  const filteredData = useMemo(() => {
    return tableData.filter((record) => {
      const item = record as Record<string, unknown>;

      const date = String(item.date ?? "");

      // Apply year filter only when the record contains a date.
      if (date && year && !date.includes(year)) {
        return false;
      }

      // Apply month filter when a month is selected.
      if (date && month) {
        if (!date.toLowerCase().includes(month.toLowerCase())) {
          return false;
        }
      }

      if (query.trim() && searchKeys.length > 0) {
        const normalizedQuery = query.trim().toLowerCase();

        const matches = searchKeys.some((key) =>
          String(item[String(key)] ?? "")
            .toLowerCase()
            .includes(normalizedQuery)
        );

        if (!matches) return false;
      }

      return true;
    });
  }, [tableData, year, month, query, searchKeys]);

  // TanStack Table instance.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: filteredData,
    columns,
    getRowId: (row) => String(getRowId(row)),
    state: {
      pagination,
    },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const getImportTemplate = (): Record<string, unknown> => {
    const existing = tableData[0] as Record<string, unknown> | undefined;
    if (existing) return { ...existing };

    const template: Record<string, unknown> = { id: "" };
    for (const column of columns) {
      if (!("accessorKey" in column) || typeof column.accessorKey !== "string") continue;
      const field = column.accessorKey;
      if (field === "serial" || field === "actions" || field === "id") continue;
      template[field] = field === "newMember"
        ? false
        : /^(fine|finePaid|renewal|renewalPaid|principal|interest|emi|paidPrincipal|remainingPrincipal|payment)$/i.test(field)
          ? 0
          : "";
    }
    return template;
  };

  // PDF export.
  const exportPdf = () => {
    const exportColumns = table
      .getAllLeafColumns()
      .filter(
        (column) =>
          column.id !== "actions" && column.id !== "serial"
      );

    const header = exportColumns.map((column) => {
      const columnHeader = column.columnDef.header;

      return typeof columnHeader === "string"
        ? columnHeader
        : column.id;
    });

    const rows = table.getFilteredRowModel().rows.map((row) =>
      exportColumns.map((column) =>
        String(row.getValue(column.id) ?? "")
      )
    );

    const document = new jsPDF({
      orientation:
        exportColumns.length > 6 ? "landscape" : "portrait",
    });

    document.setFontSize(14);

    document.text(
      searchPlaceholder
        .replace(/^Search\s+/i, "")
        .replace(/\.\.\.$/, "") || "Table Export",
      14,
      15
    );

    autoTable(document, {
      head: [header],
      body: rows,
      startY: 22,
      styles: {
        fontSize: exportColumns.length > 10 ? 6 : 8,
        cellPadding: 2,
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [5, 150, 105],
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: {
        left: 10,
        right: 10,
      },
    });

    document.save("table-export.pdf");
  };

  // CSV import.
  const importCsv = async (file?: File) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setImportMessage("Choose a CSV file to import.");
      return;
    }

    try {
      setIsImporting(true);
      setImportMessage("Reading CSV...");

      const csvText = await file.text();

      const csvRows = parseCsv(
        csvText.replace(/^\uFEFF/, "")
      );

      if (csvRows.length < 2) {
        setImportMessage("The CSV file has no data rows.");
        return;
      }

      const headerRow = csvRows[0];
      if (!headerRow) {
        setImportMessage("The CSV file is missing its header row.");
        return;
      }

      const headers = headerRow.map(normalize);

      const template = getImportTemplate();

      const fields = Object.keys(template);

      const getFieldForHeader = (header: string) => {
        const fieldMatch = fields.find(
          (field) => normalize(field) === header
        );

        if (fieldMatch) return fieldMatch;

        const columnMatch = columns.find((column) => {
          if (
            !("accessorKey" in column) ||
            typeof column.accessorKey !== "string"
          ) {
            return false;
          }

          const accessor = normalize(column.accessorKey);
          const label =
            typeof column.header === "string"
              ? normalize(column.header)
              : "";

          return accessor === header || label === header;
        });

        if (
          columnMatch &&
          "accessorKey" in columnMatch &&
          typeof columnMatch.accessorKey === "string"
        ) {
          return columnMatch.accessorKey;
        }

        return undefined;
      };

      const fieldHeaders = headers.map(getFieldForHeader);

      if (!fieldHeaders.some(Boolean)) {
        setImportMessage(
          "CSV headers do not match this table's columns."
        );
        return;
      }

      const importedRows = csvRows
        .slice(1)
        .map((values, rowIndex) => {
          const record: Record<string, unknown> = {
            ...template,
          };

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
              record[field] =
                rawValue.trim() === ""
                  ? 0
                  : Number(rawValue);
            } else if (typeof currentValue === "boolean") {
              record[field] = /^(true|yes|1)$/i.test(
                rawValue
              );
            } else {
              record[field] = rawValue;
            }
          });

          if ("id" in record && !record.id) {
            record.id = `import-${Date.now()}-${rowIndex}`;
          }

          return record as T;
        })
        .filter((record) =>
          Object.values(
            record as Record<string, unknown>
          ).some(
            (value) =>
              value !== "" &&
              value !== null &&
              value !== undefined
          )
        );

      await onImport?.(tableData, importedRows);
      setTableData(importedRows);
      onDataChange?.(importedRows);

      setPagination((current) => ({
        ...current,
        pageIndex: 0,
      }));

      setImportMessage(
        `Imported ${importedRows.length} row${
          importedRows.length === 1 ? "" : "s"
        }.`
      );
    } catch (error) {
      console.error("CSV import error:", error);
      setImportMessage("Unable to read CSV file.");
    } finally {
      setIsImporting(false);
    }
  };

  /**
   * Savings PDF parser.
   *
   * This uses the same SAV ID and approximate PDF column
   * positions as your original implementation.
   */
  const importPdf = async (file?: File) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setImportMessage("Choose a PDF file to import.");
      return;
    }

    try {
      setIsImporting(true);
      setImportMessage("Reading PDF...");

      const pdf = await pdfjsLib.getDocument({
        data: await file.arrayBuffer(),
      }).promise;

      const records: T[] = [];

      for (
        let pageNum = 1;
        pageNum <= pdf.numPages;
        pageNum++
      ) {
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();

        const items = content.items
          .filter(
            (
              item
            ): item is typeof item & {
              str: string;
              transform: number[];
            } =>
              "str" in item &&
              "transform" in item &&
              typeof item.str === "string" &&
              Array.isArray(item.transform) &&
              item.str.trim() !== ""
          )
          .map((item) => ({
            text: item.str.trim(),
            x: item.transform[4],
            y: item.transform[5],
          }));

        const rows: {
          y: number;
          items: typeof items;
        }[] = [];

        // Group PDF text into rows based on vertical position.
        for (const item of items) {
          let row = rows.find(
            (existing) =>
              Math.abs(existing.y - item.y) <= 3
          );

          if (!row) {
            row = {
              y: item.y,
              items: [],
            };

            rows.push(row);
          }

          row.items.push(item);
        }

        rows.sort((a, b) => b.y - a.y);

        const pageRecords: Record<string, string>[] = [];
        const tableHeader = rows.find((row) => {
          const text = normalize(row.items.map((item) => item.text).join(" "));
          return text.includes("date") &&
            (text.includes("member") || text.includes("name") || text.includes("borrower"));
        });
        const headerColumns = tableHeader?.items
          .map((item) => {
            const label = normalize(item.text);
            const key = label === "id" || label === "loanid" || label === "savingid" ? "id"
              : label.includes("date") ? "date"
                : label.includes("member") || label === "name" || label.includes("borrower") ? "member"
                  : label.includes("group") ? "group"
                    : label.includes("newmember") ? "newMember"
                      : label.includes("description") ? "description"
                        : label.includes("finepaid") ? "finePaid"
                          : label.includes("renewalpaid") ? "renewalPaid"
                            : label.includes("paidprincipal") ? "paidPrincipal"
                              : label.includes("remainingprincipal") ? "remainingPrincipal"
                                : label.includes("principal") ? "principal"
                                  : label.includes("renewal") ? "renewal"
                                    : label.includes("interest") ? "interest"
                                      : label === "emi" ? "emi"
                                        : label.includes("status") ? "status"
                                          : label.includes("term") ? "term"
                                            : label.includes("payment") ? "payment"
                                              : label === "fine" ? "fine"
                                                : undefined;
                // Keep unknown columns (such as SN/ID) as positional boundaries,
                // but do not import their values into any data field.
                return { key, x: item.x };
          })
          .sort((a, b) => a.x - b.x);
        const headerRecords: Record<string, string>[] = [];

        if (tableHeader && headerColumns && headerColumns.length > 1) {
          let currentRecord: Record<string, string> | undefined;

          for (const row of rows) {
            if (row.y >= tableHeader.y) continue;

            const record: Record<string, string> = {};
            for (const item of row.items) {
              const columnIndex = headerColumns.reduce((closestIndex, column, index) =>
                Math.abs(column.x - item.x) < Math.abs((headerColumns[closestIndex]?.x ?? Infinity) - item.x)
                  ? index
                  : closestIndex, 0);
              const column = headerColumns[columnIndex];
              if (!column?.key) continue;
              record[column.key] = [record[column.key], item.text].filter(Boolean).join(" ");
            }

            // Some PDFs position the date text closer to the serial-number
            // column than the Date header. Read the actual date token from
            // the whole row so it cannot be dropped by x-coordinate mapping.
            const rowText = row.items
              .slice()
              .sort((a, b) => a.x - b.x)
              .map((item) => item.text)
              .join(" ");
            const detectedDate = extractDateFromText(rowText);
            if (detectedDate) {
              if (currentRecord) headerRecords.push(currentRecord);
              currentRecord = { ...record, date: detectedDate };
              continue;
            }

            // PDFs often wrap a single person's name or description onto the
            // next visual line. Treat those lines as a continuation of the
            // previous dated record instead of importing them as blank rows.
            if (currentRecord) {
              for (const field of ["member", "group", "description"] as const) {
                const continuation = record[field]?.trim();
                if (continuation) {
                  currentRecord[field] = [currentRecord[field], continuation]
                    .filter(Boolean)
                    .join(" ");
                }
              }
            }
          }

          if (currentRecord) headerRecords.push(currentRecord);
        }

        for (const row of rows) {
          if (tableHeader) break;
          const values = [...row.items].sort(
            (a, b) => a.x - b.x
          );

          const idItem = values.find((item) =>
            /^SAV-\d+$/i.test(item.text)
          );

          if (idItem) {
            const getValue = (
              min: number,
              max: number
            ) =>
              values
                .filter(
                  (item) =>
                    item.x >= min && item.x < max
                )
                .map((item) => item.text)
                .join(" ")
                .trim();

            pageRecords.push({
              id: idItem.text,
              date: extractDateFromText(values.map((item) => item.text).join(" ")) ||
                getValue(60, 130).replace(/\bSAV-\d+\b/gi, "").trim(),
              member: getValue(130, 210),
              group: getValue(210, 280),
              newMember: getValue(280, 350),
              description: getValue(350, 450),
              fine: getValue(450, 500),
              finePaid: getValue(500, 550),
              payment: getValue(550, 620),
              interest: getValue(620, 700),
            });
          } else if (pageRecords.length > 0) {
            // Append wrapped text to the previous record.
            const last =
              pageRecords[pageRecords.length - 1];

            if (!last) continue;

            for (const item of values) {
              if (item.x >= 130 && item.x < 210) {
                last.member += ` ${item.text}`;
              } else if (
                item.x >= 350 &&
                item.x < 450
              ) {
                last.description += ` ${item.text}`;
              } else if (
                item.x >= 210 &&
                item.x < 280
              ) {
                last.group += ` ${item.text}`;
              }
            }
          }
        }

        const template = getImportTemplate();

        const pageRows = (headerRecords.length > 0 ? headerRecords : pageRecords).map((record, rowIndex) => {
          const parsed: Record<string, unknown> = { ...template };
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

          if ("id" in parsed && !record.id) {
            const prefix = "status" in parsed || "principal" in parsed ? "LN" : "SAV";
            parsed.id = `${prefix}-${Date.now()}-${pageNum}-${rowIndex}`;
          }
          return parsed as T;
        });

        records.push(...pageRows);
      }

      // Remove duplicate IDs within the imported PDF.
      const uniqueRecords = Array.from(
        new Map(
          records.map((record) => [
            String(getRowId(record)),
            record,
          ])
        ).values()
      );

      if (uniqueRecords.length === 0) {
        setImportMessage(
          "No savings records found in this PDF. Check the PDF format and column positions."
        );
        return;
      }

      // IMPORTANT:
      // Archive previous current records before replacing them.
      // The parent context handles the history storage.
      await onImport?.(tableData, uniqueRecords);

      // The newly uploaded PDF becomes Current Savings.
      setTableData(uniqueRecords);
      onDataChange?.(uniqueRecords);
      setYear("");
      setMonth("");
      setQuery("");

      setPagination((current) => ({
        ...current,
        pageIndex: 0,
      }));

      setImportMessage(
        `Successfully imported ${uniqueRecords.length} savings records.`
      );
    } catch (error) {
      console.error("PDF import error:", error);

      setImportMessage(
        error instanceof Error
          ? `PDF import failed: ${error.message}`
          : "Unable to read PDF."
      );
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Card className="overflow-hidden rounded-2xl border border-gray-200 bg-white !p-0 !gap-0 shadow-sm !ring-0">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        {searchKeys.length > 0 && (
          <label className="relative block w-full max-w-sm sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />

            <DebouncedInput
              type="search"
              value={query}
              onChange={(value: string) => {
                setQuery(value);
                setPagination((current) => ({
                  ...current,
                  pageIndex: 0,
                }));
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-heading outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
            />
          </label>
        )}

        <div className="flex w-full flex-wrap items-center justify-start gap-2 sm:ml-auto sm:w-auto sm:justify-end">
          {showImport && (
            <Input
              ref={fileInputRef}
              type="file"
              accept=".csv,.pdf,text/csv,application/pdf"
              className="sr-only"
              aria-label="Choose CSV or PDF file to import"
              onChange={(event) => {
                const file = event.target.files?.[0];

                if (!file) return;

                if (
                  file.name.toLowerCase().endsWith(".pdf")
                ) {
                  void importPdf(file);
                } else {
                  void importCsv(file);
                }

                event.target.value = "";
              }}
            />
          )}

          <div className="flex shrink-0 items-center gap-2">
            {showImport && (
              <Button
                type="button"
                variant="outline"
                disabled={isImporting}
                onClick={() =>
                  fileInputRef.current?.click()
                }
                className="!px-4 !py-2 text-sm"
              >
                <Upload
                  className="mr-2 size-4"
                  aria-hidden="true"
                />
                {isImporting ? "Importing..." : "Import"}
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={exportPdf}
              className="!px-4 !py-2 text-sm"
            >
              <Download
                className="mr-2 size-4"
                aria-hidden="true"
              />
              Export
            </Button>
          </div>

          <Select
            value={year}
            onChange={(event) => {
              setYear(event.target.value);
              setPagination((current) => ({
                ...current,
                pageIndex: 0,
              }));
            }}
            aria-label="Select year"
            className="w-full sm:w-[118px]"
          >
            <option value="">All years</option>
            {[2083, 2082, 2081, 2080, 2079].map(
              (option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              )
            )}
          </Select>

          <Select
            value={month}
            onChange={(event) => {
              setMonth(event.target.value);
              setPagination((current) => ({
                ...current,
                pageIndex: 0,
              }));
            }}
            aria-label="Select month"
            className="w-full sm:w-[160px]"
          >
            <option value="">All months</option>

            {[
              "Baisakh",
              "Jestha",
              "Ashadh",
              "Shrawan",
              "Bhadra",
              "Ashwin",
              "Kartik",
              "Mangsir",
              "Poush",
              "Magh",
              "Falgun",
              "Chaitra",
            ].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>

          {toolbarAction}
        </div>
      </div>

      {/* Import message */}
      {showImport && importMessage && (
        <p
          role="status"
          className="border-b border-gray-100 px-5 py-2 text-sm text-slate-600"
        >
          {importMessage}
        </p>
      )}

      {/* Table */}
      <Table className={tableClassName}>
        <TableHeader className="bg-gray-50">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow
              key={headerGroup.id}
              className="hover:bg-transparent"
            >
              {headerGroup.headers.map((header) => {
                const meta =
                  header.column.columnDef.meta as
                    | DataTableColumnMeta
                    | undefined;

                return (
                  <TableHead
                    key={header.id}
                    className={meta?.className}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>

        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow
              key={row.id}
              onClick={(event) => {
                if (
                  event.target instanceof Element &&
                  event.target.closest(
                    "button, a, input, select"
                  )
                ) {
                  return;
                }

                onRowClick?.(row.original);
              }}
              onKeyDown={(event) => {
                if (
                  !onRowClick ||
                  (event.key !== "Enter" &&
                    event.key !== " ")
                ) {
                  return;
                }

                event.preventDefault();
                onRowClick(row.original);
              }}
              tabIndex={onRowClick ? 0 : undefined}
              role={onRowClick ? "link" : undefined}
              className={
                onRowClick
                  ? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
                  : undefined
              }
            >
              {row.getVisibleCells().map((cell) => {
                const meta =
                  cell.column.columnDef.meta as
                    | DataTableColumnMeta
                    | undefined;

                return (
                  <TableCell
                    key={cell.id}
                    className={meta?.className}
                  >
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext()
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}

          {table.getRowModel().rows.length === 0 && (
            <TableRow className="h-64 hover:bg-transparent">
              <TableCell
                colSpan={table.getVisibleLeafColumns().length}
                className="h-64 p-0 text-sm text-muted-foreground"
              >
                <div className="grid h-64 w-full place-items-center px-5 text-center">
                  {query
                    ? `No results for “${query}”.`
                    : emptyMessage}
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* Pagination */}
      <div className="flex justify-end border-t border-gray-100 px-4 py-3 text-sm text-muted-foreground">
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <span className="mr-2 whitespace-nowrap">
            Page{" "}
            {table.getPageCount() === 0
              ? 0
              : table.getState().pagination.pageIndex + 1}{" "}
            of {Math.max(table.getPageCount(), 1)}
          </span>

          <Button
            variant="ghost"
            size="sm"
            aria-label="Go to first page"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            className="grid !size-10 place-items-center rounded-md border border-gray-200 p-0 text-heading transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronsLeft
              className="!size-6"
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            aria-label="Go to previous page"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="grid !size-10 place-items-center rounded-md border border-gray-200 p-0 text-heading transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft
              className="!size-6"
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            aria-label="Go to next page"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="grid !size-10 place-items-center rounded-md border border-gray-200 p-0 text-heading transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight
              className="!size-6"
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            aria-label="Go to last page"
            onClick={() =>
              table.setPageIndex(
                Math.max(table.getPageCount() - 1, 0)
              )
            }
            disabled={!table.getCanNextPage()}
            className="grid !size-10 place-items-center rounded-md border border-gray-200 p-0 text-heading transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronsRight
              className="!size-6"
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>
    </Card>
  );
}

export { DataTable, type DataTableColumn };
