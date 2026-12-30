import { useEffect, useState } from "react";
import { Download, RefreshCw, Settings, Sparkles } from "lucide-react";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import { getLoansReportPdf } from "@/api/loans";
import { getSavingsReportPdf } from "@/api/savings";
import { getNextMonthDate } from "./report-period";

type GeneratedReport = { title: string; filename: string; url: string };

function GeneratePage() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState("");
  const [reports, setReports] = useState<GeneratedReport[]>([]);

  useEffect(
    () => () => reports.forEach((r) => URL.revokeObjectURL(r.url)),
    [reports],
  );

  const handleGenerate = async () => {
    setIsGenerating(true);
    setMessage("");

    try {
      const [savingsPdf, loansPdf] = await Promise.all([
        getSavingsReportPdf(),
        getLoansReportPdf(),
      ]);
      const period = getNextMonthDate().iso.slice(0, 7);

      setReports([
        {
          title: "Savings report",
          filename: `hamro-samuh-savings-report-${period}.pdf`,
          url: URL.createObjectURL(savingsPdf),
        },
        {
          title: "Loan report",
          filename: `hamro-samuh-loan-report-${period}.pdf`,
          url: URL.createObjectURL(loansPdf),
        },
      ]);
      setMessage("Reports are ready to preview or download.");
    } catch {
      setMessage("Could not generate the PDF reports. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="space-y-6 text-left" aria-label="Generate">
      <Card className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center shadow-sm">
        <span className="relative mb-4 grid size-20 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <RefreshCw className="absolute inset-0 size-20 animate-[spin_12s_linear_infinite]" strokeWidth={2.2} aria-hidden="true" />
          <Settings className="relative size-10 fill-emerald-200" strokeWidth={2.4} aria-hidden="true" />
        </span>
        <Text as="h3" size="lg" weight="semibold" className="text-heading">
          Your generation workspace
        </Text>
        <Text className="mt-2 max-w-md text-sm leading-6 text-gray-500">
          Download the current savings and loan records as separate PDF reports.
        </Text>
        <Button
          className="mt-5 gap-2 !bg-emerald-600 px-6 text-white hover:!bg-emerald-700"
          onClick={handleGenerate}
          disabled={isGenerating}
        >
          <Sparkles size={16} aria-hidden="true" />
          {isGenerating ? "Generating..." : "Generate Next Month"}
        </Button>
        <Text as="p" size="sm" className="mt-3 min-h-5 text-emerald-700" aria-live="polite">
          {message}
        </Text>
      </Card>

      {reports.length > 0 && (
        <div className="flex flex-col gap-6 2xl:flex-row">
          {reports.map((report) => (
            <Card key={report.filename} className="min-w-0 flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white !p-0 shadow-sm">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
                <Text as="h3" size="lg" weight="semibold" className="text-heading">
                  {report.title}
                </Text>
                <a href={report.url} download={report.filename} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700">
                  <Download size={16} aria-hidden="true" />
                  Download PDF
                </a>
              </div>
              <iframe src={report.url} title={report.title} className="h-[90vh] min-h-[800px] w-full bg-slate-100" />
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}

export default GeneratePage;