import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
} from "lucide-react";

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
import { ImportFile } from "./importfile";
import type { ImportValidationOptions } from "@/components/ui/import/import-validator";
import { ExportFile } from "./exportfile";
import { DateFilter } from "./date-filter";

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
  importValidation?: ImportValidationOptions<T>;
  onRowClick?: (row: T) => void;
};

const EMPTY_SEARCH_KEYS: never[] = [];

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
  importValidation,
  onRowClick,
}: DataTableProps<T>) {
  const [tableData, setTableData] = useState<T[]>(data);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [importMessage, setImportMessage] = useState("");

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

  const handleImportedRows = (rows: T[], clearFilters: boolean) => {
    setTableData(rows);
    onDataChange?.(rows);
    if (clearFilters) {
      setYear("");
      setMonth("");
      setQuery("");
    }
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  };

  const exportColumns = table
    .getAllLeafColumns()
    .filter((column) => column.id !== "actions" && column.id !== "serial");
  const exportHeaders = exportColumns.map((column) => {
    const columnHeader = column.columnDef.header;
    return typeof columnHeader === "string" ? columnHeader : column.id;
  });
  const exportRows = table.getFilteredRowModel().rows.map((row) =>
    exportColumns.map((column) => String(row.getValue(column.id) ?? "")),
  );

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
          <div className="flex shrink-0 items-center gap-2">
            {showImport && (
              <ImportFile
                currentRows={tableData}
                columns={columns}
                getRowId={getRowId}
                getTemplate={getImportTemplate}
                validation={importValidation}
                onImport={onImport}
                onImportMessage={setImportMessage}
                onImported={handleImportedRows}
                showMessage={false}
              />
            )}

            <ExportFile
              headers={exportHeaders}
              rows={exportRows}
              title={searchPlaceholder.replace(/^Search\s+/i, "").replace(/\.\.\.$/, "") || "Table Export"}
            />
          </div>

          <DateFilter
            year={year}
            month={month}
            onYearChange={(value) => {
              setYear(value);
              setPagination((current) => ({
                ...current,
                pageIndex: 0,
              }));
            }}
            onMonthChange={(value) => {
              setMonth(value);
              setPagination((current) => ({
                ...current,
                pageIndex: 0,
              }));
            }}
          />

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
