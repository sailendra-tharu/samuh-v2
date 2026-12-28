import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  type PaginationState,
} from "@tanstack/react-table";

import type { DataTableProps } from "./data-table.types";
import { createImportTemplate, getExportData } from "./data-table.utils";

const EMPTY_SEARCH_KEYS: never[] = [];

export function useDataTable<T>({
  data,
  columns,
  getRowId,
  onDataChange,
  searchKeys = EMPTY_SEARCH_KEYS,
  initialPageSize = 10,
}: Pick<
  DataTableProps<T>,
  "data" | "columns" | "getRowId" | "onDataChange" | "searchKeys" | "initialPageSize"
>) {
  const [tableData, setTableData] = useState<T[]>(data);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [importMessage, setImportMessage] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  });

  useEffect(() => {
    setTableData(data);
  }, [data]);

  useEffect(() => {
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, [tableData.length]);

  const filteredData = useMemo(() => {
    return tableData.filter((record) => {
      const item = record as Record<string, unknown>;
      const date = String(item.date ?? "");

      if (date && year && !date.includes(year)) return false;
      if (date && month && !date.toLowerCase().includes(month.toLowerCase())) {
        return false;
      }

      if (query.trim() && searchKeys.length > 0) {
        const normalizedQuery = query.trim().toLowerCase();
        const matches = searchKeys.some((key) =>
          String(item[String(key)] ?? "").toLowerCase().includes(normalizedQuery),
        );
        if (!matches) return false;
      }

      return true;
    });
  }, [tableData, year, month, query, searchKeys]);

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: filteredData,
    columns,
    getRowId: (row) => String(getRowId(row)),
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const handleQueryChange = useCallback((value: string) => {
    setQuery(value);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, []);

  const handleYearChange = useCallback((value: string) => {
    setYear(value);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, []);

  const handleMonthChange = useCallback((value: string) => {
    setMonth(value);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, []);

  const handleImportedRows = useCallback(
    (rows: T[], clearFilters: boolean) => {
      setTableData(rows);
      onDataChange?.(rows);

      if (clearFilters) {
        setYear("");
        setMonth("");
        setQuery("");
      }

      setPagination((current) => ({ ...current, pageIndex: 0 }));
    },
    [onDataChange],
  );

  const getImportTemplate = useCallback(
    () => createImportTemplate(tableData, columns),
    [tableData, columns],
  );
  const exportData = getExportData(table);

  return {
    tableData,
    query,
    year,
    month,
    importMessage,
    setImportMessage,
    table,
    handleQueryChange,
    handleYearChange,
    handleMonthChange,
    handleImportedRows,
    getImportTemplate,
    exportHeaders: exportData.headers,
    exportRows: exportData.rows,
  };
}
