import {
  flexRender,
  type Table as ReactTable,
} from "@tanstack/react-table";

import { Button } from "@/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DataTablePagination } from "@/components/ui/data-table-pagination";

import type { DataTableColumnMeta } from "./data-table.types";

type DataTableContentProps<T> = {
  table: ReactTable<T>;
  tableClassName?: string;
  isLoading: boolean;
  error: string | null;
  onRetry?: () => void;
  onRowClick?: (row: T) => void;
  query: string;
  emptyMessage: string;
};

export function DataTableContent<T>({
  table,
  tableClassName,
  isLoading,
  error,
  onRetry,
  onRowClick,
  query,
  emptyMessage,
}: DataTableContentProps<T>) {
  return (
    <>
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
          {isLoading ? (
            <>
              <TableRow className="sr-only">
                <TableCell colSpan={table.getVisibleLeafColumns().length}>
                  Loading records
                </TableCell>
              </TableRow>
              {Array.from({ length: 6 }, (_, rowIndex) => (
                <TableRow
                  key={`skeleton-row-${rowIndex}`}
                  aria-hidden="true"
                  className="hover:bg-transparent"
                >
                  {table.getVisibleLeafColumns().map((column, columnIndex) => {
                    const meta = column.columnDef.meta as DataTableColumnMeta | undefined;
                    const widthClass =
                      columnIndex === 0
                        ? "w-8"
                        : columnIndex === 1
                          ? "w-20"
                          : columnIndex % 3 === 0
                            ? "w-28"
                            : "w-36";

                    return (
                      <TableCell key={`${column.id}-${rowIndex}`} className={meta?.className}>
                        <div className={`h-4 max-w-full animate-pulse rounded bg-slate-200 ${widthClass}`} />
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </>
          ) : error ? (
            <TableRow className="h-64 hover:bg-transparent">
              <TableCell colSpan={table.getVisibleLeafColumns().length} className="h-64">
                <div role="alert" className="flex flex-col items-center justify-center gap-3 text-center">
                  <p className="text-sm text-red-600">{error}</p>
                  {onRetry && (
                    <Button type="button" variant="outline" onClick={onRetry}>
                      Try again
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ) : (
            <>
              {table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  onClick={(event) => {
                    if (
                      event.target instanceof Element &&
                      event.target.closest("button, a, input, select")
                    ) {
                      return;
                    }
                    onRowClick?.(row.original);
                  }}
                  onKeyDown={(event) => {
                    if (!onRowClick || (event.key !== "Enter" && event.key !== " ")) return;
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
            </>
          )}
        </TableBody>
      </Table>

      {!isLoading && !error && <DataTablePagination table={table} />}
    </>
  );
}
