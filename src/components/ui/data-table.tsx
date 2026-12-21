
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Search } from "lucide-react";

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
import DebouncedInput from "@/components/debouncedInput";
import { ImportFile } from "./importfile";
import type { ImportValidationOptions } from "@/components/ui/import/import-validator";
import { ExportFile } from "./exportfile";
import { DateFilter } from "./date-filter";
import { DataTablePagination } from "./data-table-pagination.tsx";

type DataTableColumnMeta = {
  className?: string;
};

type DataTableColumn<TData> = ColumnDef<TData, unknown>;

type DataTableProps<T> = {
  data: T[];
  onDataChange?: (rows: T[]) => void;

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

  // Synchronize local table data with parent data.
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

      if (date && year && !date.includes(year)) {
        return false;
      }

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

  // Import template.
  const getImportTemplate = (): Record<string, unknown> => {
    const existing = tableData[0] as Record<string, unknown> | undefined;

    if (existing) return { ...existing };

    const template: Record<string, unknown> = { id: "" };

    for (const column of columns) {
      if (
        !("accessorKey" in column) ||
        typeof column.accessorKey !== "string"
      ) {
        continue;
      }

      const field = column.accessorKey;

      if (field === "serial" || field === "actions" || field === "id") {
        continue;
      }

      template[field] =
        field === "newMember"
          ? false
          : /^(fine|finePaid|renewal|renewalPaid|principal|interest|emi|paidPrincipal|remainingPrincipal|payment)$/i.test(
            field
          )
            ? 0
            : "";
    }

    return template;
  };

  // Handle imported rows.
  const handleImportedRows = (rows: T[], clearFilters: boolean) => {
    setTableData(rows);
    onDataChange?.(rows);

    if (clearFilters) {
      setYear("");
      setMonth("");
      setQuery("");
    }

    setPagination((current) => ({
      ...current,
      pageIndex: 0,
    }));
  };

  // Export columns.
  const exportColumns = table
    .getAllLeafColumns()
    .filter(
      (column) => column.id !== "actions" && column.id !== "serial"
    );

  const exportHeaders = exportColumns.map((column) => {
    const columnHeader = column.columnDef.header;

    return typeof columnHeader === "string"
      ? columnHeader
      : column.id;
  });

  const exportRows = table.getFilteredRowModel().rows.map((row) =>
    exportColumns.map((column) =>
      String(row.getValue(column.id) ?? "")
    )
  );

  return (
    <Card className="w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-gray-200 bg-white !p-0 !gap-0 shadow-sm !ring-0">

      {/* Toolbar */}
      <div className="flex w-full min-w-0 flex-col gap-3 border-b border-gray-100 p-3 sm:p-5 lg:flex-row lg:items-center lg:justify-between">

        {/* Search */}
        {searchKeys.length > 0 && (
          <label className="relative block w-full min-w-0 lg:w-64 lg:shrink-0">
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
              className="h-10 w-full min-w-0 rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-heading outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
            />
          </label>
        )}

        {/* Toolbar actions */}
        <div className="flex w-full min-w-0 flex-wrap items-center justify-start gap-2 lg:w-auto lg:flex-1 lg:justify-end">

          {/* Import and Export */}
          <div className="flex min-w-0 flex-wrap items-center gap-2">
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
              title={
                searchPlaceholder
                  .replace(/^Search\s+/i, "")
                  .replace(/\.\.\.$/, "") ||
                "Table Export"
              }
            />
          </div>

          {/* Date filters */}
          <div className="min-w-0 max-w-full">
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
          </div>

          {/* Custom toolbar action */}
          {toolbarAction && (
            <div className="w-full min-w-0 sm:w-auto">
              {toolbarAction}
            </div>
          )}
        </div>
      </div>

      {/* Import message */}
      {showImport && importMessage && (
        <p
          role="status"
          className="break-words border-b border-gray-100 px-4 py-2 text-sm text-slate-600"
        >
          {importMessage}
        </p>
      )}

      {/* Responsive table wrapper */}
      <div className="w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain">

        <Table
          className={`w-full ${tableClassName ?? ""}`}
        >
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

            {/* Empty state */}
            {table.getRowModel().rows.length === 0 && (
              <TableRow className="h-64 hover:bg-transparent">
                <TableCell
                  colSpan={
                    table.getVisibleLeafColumns().length
                  }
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
      </div>

      {/* Pagination */}
      <div className="w-full min-w-0 max-w-full overflow-hidden">
        <DataTablePagination table={table} />
      </div>

    </Card>
  );
}

export { DataTable, type DataTableColumn };
