import { Card } from "@/components/ui/card";

import { DataTableContent } from "./DataTableContent";
import { DataTableToolbar } from "./DataTableToolbar";
import type { DataTableProps, DataTableColumn } from "./data-table.types";
import { useDataTable } from "./useDataTable";

function DataTable<T>({
  data,
  columns,
  getRowId,
  onDataChange,
  onImport,
  searchKeys,
  searchPlaceholder = "Search...",
  emptyMessage = "No results found.",
  tableClassName,
  initialPageSize,
  toolbarAction,
  showImport,
  importValidation,
  onRowClick,
  pagination,
  isLoading = false,
  error = null,
  onRetry,
}: DataTableProps<T>) {
  const tableState = useDataTable({
    data,
    columns,
    getRowId,
    onDataChange,
    searchKeys,
    initialPageSize,
    pagination,
  });

  return (
    <Card className="overflow-hidden rounded-2xl border border-gray-200 bg-white !p-0 !gap-0 shadow-sm !ring-0">
      <DataTableToolbar
        columns={columns}
        getRowId={getRowId}
        onImport={onImport}
        importValidation={importValidation}
        searchKeys={searchKeys}
        searchPlaceholder={searchPlaceholder}
        showImport={showImport}
        toolbarAction={toolbarAction}
        state={tableState}
      />
      <DataTableContent
        table={tableState.table}
        tableClassName={tableClassName}
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
        onRowClick={onRowClick}
        query={tableState.query}
        emptyMessage={emptyMessage}
      />
    </Card>
  );
}

export { DataTable, type DataTableColumn };