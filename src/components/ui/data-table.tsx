import type { ReactNode } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './button'
import { Text } from './text'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table'

type DataTableProps<TData> = {
  columns: ColumnDef<TData>[]
  data: TData[]
  emptyMessage?: ReactNode
  className?: string
  pageSize?: number
  showPagination?: boolean
}

export function DataTable<TData>({
  columns,
  data,
  emptyMessage = 'No results found.',
  className,
  pageSize = 5,
  showPagination = false,
}: DataTableProps<TData>) {
  const table = useReactTable({
    columns,
    data,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize } },
  })

  const { pageIndex, pageSize: currentPageSize } = table.getState().pagination
  const rowCount = table.getPrePaginationRowModel().rows.length
  const firstRow = rowCount === 0 ? 0 : pageIndex * currentPageSize + 1
  const lastRow = Math.min((pageIndex + 1) * currentPageSize, rowCount)

  return (
    <div className={className}>
      <div className="overflow-hidden rounded-xl border border-samuh-border bg-white shadow-[0_8px_24px_rgba(23,40,58,.06)]">
        <Table>
          <TableHeader className="bg-samuh-sidebar">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-b-0 hover:bg-samuh-sidebar">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    style={{ width: header.getSize() }}
                    className="h-12 border-r border-white/15 px-5 text-[15px] font-extrabold text-white last:border-r-0"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? 'selected' : undefined}
                  className={`h-[72px] border-b border-samuh-border ${row.index % 2 === 0 ? 'bg-white hover:bg-samuh-app-bg' : 'bg-samuh-app-bg/50 hover:bg-samuh-app-bg'}`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      style={{ width: cell.column.getSize() }}
                      className="border-r border-samuh-border px-5 py-3 last:border-r-0"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-samuh-muted">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {showPagination && (
          <div className="flex flex-col gap-3 border-t border-samuh-border px-5 py-3 sm:h-16 sm:flex-row sm:items-center sm:justify-between sm:py-0">
            <Text size="xs" weight="regular" className="text-samuh-muted">
              Showing {firstRow} to {lastRow} of {rowCount} members
            </Text>
            <div className="flex items-center justify-end gap-2">
              <Button variant="outline" size="icon" className="border-samuh-border text-samuh-muted" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label="Previous page">
                <ChevronLeft className="size-4" />
              </Button>
              {Array.from({ length: table.getPageCount() }, (_, index) => (
                <Button
                  key={index}
                  size="icon"
                  className={index === pageIndex ? 'bg-samuh-green text-white' : 'border-samuh-border text-samuh-muted'}
                  variant={index === pageIndex ? 'default' : 'outline'}
                  onClick={() => table.setPageIndex(index)}
                  aria-label={`Page ${index + 1}`}
                >
                  {index + 1}
                </Button>
              ))}
              <Button variant="outline" size="icon" className="border-samuh-border text-samuh-muted" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label="Next page">
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
