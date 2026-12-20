import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Search, Download, Upload } from "lucide-react";
import autoTable from "jspdf-autotable";
import { jsPDF } from "jspdf";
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

type DataTableColumnMeta = {
  className?: string;
};

type DataTableColumn<TData> = ColumnDef<TData, unknown>;

type DataTableProps<T> = {
  data: T[];
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string | number;
  searchKeys?: (keyof T)[];
  searchPlaceholder?: string;
  emptyMessage?: string;
  tableClassName?: string;
  initialPageSize?: number;
  toolbarAction?: ReactNode;
  onRowClick?: (row: T) => void;
};

function DataTable<T>({
  data,
  columns,
  getRowId,
  searchKeys = [],
  searchPlaceholder = "Search...",
  emptyMessage = "No results found.",
  tableClassName,
  initialPageSize,
  toolbarAction,
  onRowClick,
}: DataTableProps<T>) {
  const [tableData, setTableData] = useState(data);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("2083");
  const [month, setMonth] = useState("");
  const [importMessage, setImportMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize ?? 10,
  });
  useEffect(() => {
    setTableData(data);
  }, [data]);
  // TanStack Table's instance methods are intentionally consumed directly by this component.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: tableData,
    columns,
    getRowId: (row) => String(getRowId(row)),
    state: { globalFilter: query, pagination },
    onGlobalFilterChange: setQuery,
    onPaginationChange: setPagination,
    globalFilterFn: (row, _columnId, filterValue) => {
      const normalizedQuery = String(filterValue ?? "").trim().toLowerCase();
      if (!normalizedQuery || searchKeys.length === 0) return true;

      return searchKeys.some((key) =>
        String(row.original[key] ?? "").toLowerCase().includes(normalizedQuery)
      );
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const exportPdf = () => {
    const exportColumns = table.getAllLeafColumns().filter((column) => column.id !== "actions");
    const header = exportColumns.map((column) => {
      const columnHeader = column.columnDef.header;
      return typeof columnHeader === "string" ? columnHeader : column.id;
    });
    const rows = table.getFilteredRowModel().rows.map((row) =>
      exportColumns.map((column) => String(column.id === "serial" ? row.index + 1 : row.getValue(column.id) ?? ""))
    );
    const document = new jsPDF({ orientation: exportColumns.length > 6 ? "landscape" : "portrait" });
    document.setFontSize(14);
    document.text(searchPlaceholder.replace(/^Search\s+/i, "").replace(/\.\.\.$/, "") || "Table Export", 14, 15);
    autoTable(document, {
      head: [header],
      body: rows,
      startY: 22,
      styles: { fontSize: exportColumns.length > 10 ? 6 : 8, cellPadding: 2, overflow: "linebreak" },
      headStyles: { fillColor: [5, 150, 105] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      margin: { left: 10, right: 10 },
    });
    document.save("table-export.pdf");
  };

  const importCsv = async (file?: File) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setImportMessage("Choose a CSV file to import.");
      return;
    }

    const text = await file.text();
    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
    if (lines.length < 2) {
      setImportMessage("The CSV file has no data rows.");
      return;
    }

    const parseCsvRow = (line: string) => {
      const values: string[] = [];
      let value = "";
      let insideQuotes = false;
      for (let index = 0; index < line.length; index += 1) {
        const character = line[index];
        if (character === '"' && line[index + 1] === '"' && insideQuotes) {
          value += '"';
          index += 1;
        } else if (character === '"') {
          insideQuotes = !insideQuotes;
        } else if (character === "," && !insideQuotes) {
          values.push(value.trim());
          value = "";
        } else {
          value += character;
        }
      }
      values.push(value.trim());
      return values;
    };

    const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
    const headers = parseCsvRow(lines[0] ?? "").map(normalize);
    const template = tableData[0] as Record<string, unknown> | undefined;
    if (!template) {
      setImportMessage("Add at least one table row before importing CSV data.");
      return;
    }

    const fields = Object.keys(template);
    const getFieldForHeader = (header: string) => {
      const match = fields.find((field) => normalize(field) === header)
        ?? columns.find((column) => {
          if (!("accessorKey" in column) || typeof column.accessorKey !== "string") return false;
          const label = typeof column.header === "string" ? normalize(column.header) : "";
          return normalize(column.accessorKey) === header || label === header;
        });
      return typeof match === "string" ? match : match && "accessorKey" in match ? String(match.accessorKey) : undefined;
    };
    const fieldHeaders = headers.map(getFieldForHeader);
    if (!fieldHeaders.some(Boolean)) {
      setImportMessage("CSV headers do not match this table's columns.");
      return;
    }

    const importedRows = lines.slice(1).map((line, rowIndex) => {
      const values = parseCsvRow(line);
      const record: Record<string, unknown> = { ...template };
      fieldHeaders.forEach((field, columnIndex) => {
        if (!field || field === "serial" || field === "actions" || values[columnIndex] === undefined) return;
        const rawValue = values[columnIndex];
        const currentValue = template[field];
        record[field] = typeof currentValue === "number"
          ? Number(rawValue) || 0
          : typeof currentValue === "boolean"
            ? /^(true|yes|1)$/i.test(rawValue)
            : rawValue;
      });
      if ("id" in record && !record.id) record.id = `import-${Date.now()}-${rowIndex}`;
      return record as T;
    }).filter((record) => Object.values(record as Record<string, unknown>).some((value) => value !== "" && value !== null));

    setTableData((current) => [...current, ...importedRows]);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
    setImportMessage(`Imported ${importedRows.length} row${importedRows.length === 1 ? "" : "s"}.`);
  };

  return (
    <Card className="overflow-hidden rounded-2xl border border-gray-200 bg-white !p-0 !gap-0 shadow-sm !ring-0">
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
              onChange={setQuery}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-heading outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
            />
          </label>
        )}

        <div className="flex w-full flex-wrap items-center justify-start gap-2 sm:ml-auto sm:w-auto sm:justify-end">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            aria-label="Choose CSV file to import"
            onChange={(event) => {
              void importCsv(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <div className="flex shrink-0 items-center gap-2">
            <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} className="!px-4 !py-2 text-sm">
              <Upload className="mr-2 size-4" aria-hidden="true" />
              Import
            </Button>
            <Button type="button" variant="outline" onClick={exportPdf} className="!px-4 !py-2 text-sm">
              <Download className="mr-2 size-4" aria-hidden="true" />
              Export
            </Button>
          </div>
          <Select
            value={year}
            onChange={(event) => {
              setYear(event.target.value);
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
            aria-label="Select year"
            className="w-full sm:w-[118px]"
          >
            {[2083, 2082, 2081, 2080, 2079].map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </Select>
          <Select
            value={month}
            onChange={(event) => {
              setMonth(event.target.value);
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
            aria-label="Select month"
            className="w-full sm:w-[160px]"
          >
            <option value="">Select month</option>
            {["Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"].map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </Select>
          {toolbarAction}
        </div>
      </div>
      {importMessage && (
        <p role="status" className="border-b border-gray-100 px-5 py-2 text-sm text-slate-600">
          {importMessage}
        </p>
      )}

      <Table className={tableClassName}>
        <TableHeader className="bg-gray-50">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => {
                const meta = header.column.columnDef.meta as DataTableColumnMeta | undefined;

                return (
                  <TableHead key={header.id} className={meta?.className}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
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
                if (event.target instanceof Element && event.target.closest("button, a, input, select")) return;
                onRowClick?.(row.original);
              }}
              onKeyDown={(event) => {
                if (!onRowClick || (event.key !== "Enter" && event.key !== " ")) return;
                event.preventDefault();
                onRowClick(row.original);
              }}
              tabIndex={onRowClick ? 0 : undefined}
              role={onRowClick ? "link" : undefined}
              className={onRowClick ? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500" : undefined}
            >
              {row.getVisibleCells().map((cell) => {
                const meta = cell.column.columnDef.meta as DataTableColumnMeta | undefined;

                return (
                  <TableCell key={cell.id} className={meta?.className}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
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
                  {query ? `No results for “${query}”.` : emptyMessage}
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="flex justify-end border-t border-gray-100 px-4 py-3 text-sm text-muted-foreground">
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <span className="mr-2 whitespace-nowrap">
            Page {table.getState().pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}
          </span>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Go to first page"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            className="grid !size-10 place-items-center rounded-md border border-gray-200 p-0 text-heading transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronsLeft className="!size-6" strokeWidth={2.5} aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Go to previous page"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="grid !size-10 place-items-center rounded-md border border-gray-200 p-0 text-heading transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="!size-6" strokeWidth={2.5} aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Go to next page"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="grid !size-10 place-items-center rounded-md border border-gray-200 p-0 text-heading transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="!size-6" strokeWidth={2.5} aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Go to last page"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
            className="grid !size-10 place-items-center rounded-md border border-gray-200 p-0 text-heading transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronsRight className="!size-6" strokeWidth={2.5} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

export { DataTable, type DataTableColumn };
