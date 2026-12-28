import { Search } from "lucide-react";

import DebouncedInput from "@/components/debouncedInput";
import { ImportFile } from "@/components/ui/importfile";
import { ExportFile } from "@/components/ui/exportfile";
import { DateFilter } from "@/components/ui/date-filter";

import type { DataTableProps } from "./data-table.types";
import type { useDataTable } from "./useDataTable";

type DataTableToolbarProps<T> = Pick<
  DataTableProps<T>,
  | "columns"
  | "getRowId"
  | "onImport"
  | "importValidation"
  | "searchKeys"
  | "searchPlaceholder"
  | "showImport"
  | "toolbarAction"
> & {
  state: ReturnType<typeof useDataTable<T>>;
};

export function DataTableToolbar<T>({
  columns,
  getRowId,
  onImport,
  importValidation,
  searchKeys,
  searchPlaceholder = "Search...",
  showImport = true,
  toolbarAction,
  state,
}: DataTableToolbarProps<T>) {
  return (
    <>
      <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        {searchKeys && searchKeys.length > 0 && (
          <label className="relative block w-full max-w-sm sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <DebouncedInput
              type="search"
              value={state.query}
              onChange={state.handleQueryChange}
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
                currentRows={state.tableData}
                columns={columns}
                getRowId={getRowId}
                getTemplate={state.getImportTemplate}
                validation={importValidation}
                onImport={onImport}
                onImportMessage={state.setImportMessage}
                onImported={state.handleImportedRows}
                showMessage={false}
              />
            )}
            <ExportFile
              headers={state.exportHeaders}
              rows={state.exportRows}
              title={
                searchPlaceholder.replace(/^Search\s+/i, "").replace(/\.\.\.$/, "") ||
                "Table Export"
              }
            />
          </div>

          <DateFilter
            year={state.year}
            month={state.month}
            onYearChange={state.handleYearChange}
            onMonthChange={state.handleMonthChange}
          />
          {toolbarAction}
        </div>
      </div>

      {showImport && state.importMessage && (
        <p role="status" className="border-b border-gray-100 px-5 py-2 text-sm text-slate-600">
          {state.importMessage}
        </p>
      )}
    </>
  );
}
