import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import type { Table as ReactTable } from "@tanstack/react-table";

import { Button } from "@/components/button";

type DataTablePaginationProps<TData> = {
  table: ReactTable<TData>;
};

function DataTablePagination<TData>({ table }: DataTablePaginationProps<TData>) {
  return (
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
          onClick={() =>
            table.setPageIndex(Math.max(table.getPageCount() - 1, 0))
          }
          disabled={!table.getCanNextPage()}
          className="grid !size-10 place-items-center rounded-md border border-gray-200 p-0 text-heading transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronsRight className="!size-6" strokeWidth={2.5} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export { DataTablePagination };