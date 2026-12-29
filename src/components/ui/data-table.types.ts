import type { ColumnDef } from "@tanstack/react-table";
import type { ReactNode } from "react";

import type { ImportValidationOptions } from "@/components/ui/import/import-validator";

export type DataTableColumnMeta = {
  className?: string;
};

export type DataTableColumn<TData> = ColumnDef<TData, unknown>;

export type OffsetPagination = {
  pageIndex: number;
  pageSize: number;
  rowCount: number;
  onPaginationChange: (pagination: { pageIndex: number; pageSize: number }) => void;
};

export type DataTableProps<T> = {
  data: T[];
  onDataChange?: (rows: T[]) => void;
  onImport?: (
    previousCurrentRecords: T[],
    newRecords: T[],
  ) => void | Promise<void>;
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string | number;
  searchKeys?: (keyof T)[];
  searchPlaceholder?: string;
  emptyMessage?: string;
  tableClassName?: string;
  initialPageSize?: number;
  pagination?: OffsetPagination;
  toolbarAction?: ReactNode;
  showImport?: boolean;
  importValidation?: ImportValidationOptions<T>;
  onRowClick?: (row: T) => void;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
};
