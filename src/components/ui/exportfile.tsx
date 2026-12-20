import { Download } from "lucide-react";
import autoTable from "jspdf-autotable";
import { jsPDF } from "jspdf";

import { Button } from "@/components/button";

type ExportFileProps = {
  headers: string[];
  rows: string[][];
  title?: string;
  fileName?: string;
};

function ExportFile({
  headers,
  rows,
  title = "Table Export",
  fileName = "table-export.pdf",
}: ExportFileProps) {
  const exportPdf = () => {
    const document = new jsPDF({
      orientation: headers.length > 6 ? "landscape" : "portrait",
    });
    document.setFontSize(14);
    document.text(title, 14, 15);

    autoTable(document, {
      head: [headers],
      body: rows,
      startY: 22,
      styles: {
        fontSize: headers.length > 10 ? 6 : 8,
        cellPadding: 2,
        overflow: "linebreak",
      },
      headStyles: { fillColor: [5, 150, 105] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      margin: { left: 10, right: 10 },
    });

    document.save(fileName);
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={exportPdf}
      className="!px-4 !py-2 text-sm"
    >
      <Download className="mr-2 size-4" aria-hidden="true" />
      Export
    </Button>
  );
}

export { ExportFile };
