import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";

import { Button } from "@/components/button";
import { Input } from "@/components/ui/input";
import { ImportFileError, importFile } from "@/components/ui/import/import-service";
import type { ImportTemplate } from "@/components/ui/import/import-mapper";
import type { ImportValidationOptions } from "@/components/ui/import/import-validator";

type ImportFileProps<T> = {
  currentRows: T[];
  columns: ColumnDef<T, unknown>[];
  getRowId: (row: T) => string | number;
  getTemplate: () => ImportTemplate;
  validation?: ImportValidationOptions<T>;
  onImport?: (previousRows: T[], importedRows: T[]) => void | Promise<void>;
  onImported: (rows: T[], clearFilters: boolean) => void;
  onImportMessage?: (message: string) => void;
  showMessage?: boolean;
};

function ImportFile<T>({
  currentRows,
  columns,
  getRowId,
  getTemplate,
  validation,
  onImport,
  onImported,
  onImportMessage,
  showMessage = true,
}: ImportFileProps<T>) {
  const [importMessage, setImportMessage] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateImportMessage = (message: string) => {
    setImportMessage(message);
    onImportMessage?.(message);
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const isPdf = file.name.toLowerCase().endsWith(".pdf");
    setIsImporting(true);
    updateImportMessage(`Reading ${isPdf ? "PDF" : "CSV"}...`);

    try {
      const message = await importFile({
        file,
        currentRows,
        columns,
        getRowId,
        getTemplate,
        validation,
        onImport,
        onImported,
      });
      updateImportMessage(message);
    } catch (error) {
      console.error("File import error:", error);
      updateImportMessage(
        error instanceof ImportFileError
          ? error.message
          : error instanceof Error
            ? `Import failed: ${error.message}`
            : "Unable to read the selected file.",
      );
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <>
      <Input
        ref={fileInputRef}
        type="file"
        accept=".csv,.pdf,text/csv,application/pdf"
        className="sr-only"
        aria-label="Choose CSV or PDF file to import"
        onChange={(event) => void handleFileChange(event)}
      />
      <Button
        type="button"
        variant="outline"
        disabled={isImporting}
        onClick={() => fileInputRef.current?.click()}
        className="!px-4 !py-2 text-sm"
      >
        <Upload className="mr-2 size-4" aria-hidden="true" />
        {isImporting ? "Importing..." : "Import"}
      </Button>
      {showMessage && importMessage && (
        <p role="status" className="border-b border-gray-100 px-5 py-2 text-sm text-slate-600">
          {importMessage}
        </p>
      )}
    </>
  );
}

export { ImportFile };
