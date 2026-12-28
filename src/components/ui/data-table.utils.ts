import type { ColumnDef, Table } from "@tanstack/react-table";

export function createImportTemplate<T>(
  rows: T[],
  columns: ColumnDef<T, unknown>[],
): Record<string, unknown> {
  const existing = rows[0] as Record<string, unknown> | undefined;
  if (existing) return { ...existing };

  const template: Record<string, unknown> = { id: "" };

  for (const column of columns) {
    if (!("accessorKey" in column) || typeof column.accessorKey !== "string") {
      continue;
    }

    const field = column.accessorKey;
    if (field === "serial" || field === "actions" || field === "id") continue;

    template[field] =
      field === "newMember"
        ? 0
        : /^(fine|finePaid|renewal|renewalPaid|principal|interest|emi|paidPrincipal|remainingPrincipal|payment)$/i.test(
              field,
            )
          ? 0
          : "";
  }

  return template;
}

export function getExportData<T>(table: Table<T>) {
  const columns = table
    .getAllLeafColumns()
    .filter((column) => column.id !== "actions" && column.id !== "serial");

  return {
    headers: columns.map((column) => {
      const header = column.columnDef.header;
      return typeof header === "string" ? header : column.id;
    }),
    rows: table
      .getFilteredRowModel()
      .rows.map((row) =>
        columns.map((column) => String(row.getValue(column.id) ?? "")),
      ),
  };
}
