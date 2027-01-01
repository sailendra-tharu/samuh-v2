
import { useEffect, useRef, useState } from "react";
import { Download, Sparkles } from "lucide-react";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getLoans } from "@/api/loans";
import { getSavings } from "@/api/savings";
import type { Loan } from "@/data/loans";
import type { Saving } from "@/data/savings";
import { generateLoansPdf, generateSavingsPdf } from "./report-pdf";

type GeneratedReport = {
  title: string;
  filename: string;
  url: string;
};

function GeneratePage() {
  const [savings, setSavings] = useState<Saving[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState("");
  const [reports, setReports] = useState<GeneratedReport[]>([]);
  const reportsRef = useRef(reports);

  useEffect(() => {
    let active = true;

    const loadAllSavings = async () => {
      const all = new Map<Saving["id"], Saving>();
      const limit = 100;

      for (let page = 1; ; page += 1) {
        const response = await getSavings(page, limit);
        if (response.data.length === 0) break;

        const previousSize = all.size;
        response.data.forEach((saving) => all.set(saving.id, saving));
        if (all.size === previousSize || response.data.length < limit) break;
      }

      return [...all.values()];
    };

    const loadAllLoans = async () => {
      const all = new Map<Loan["id"], Loan>();
      const limit = 100;

      for (let offset = 0; ; offset += limit) {
        const response = await getLoans(offset, limit);
        if (response.data.length === 0) break;

        const previousSize = all.size;
        response.data.forEach((loan) => all.set(loan.id, loan));
        if (all.size === previousSize || response.data.length < limit) break;
      }

      return [...all.values()];
    };

    Promise.all([loadAllSavings(), loadAllLoans()])
      .then(([savingRows, loanRows]) => {
        if (!active) return;
        setSavings(savingRows);
        setLoans(loanRows);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : "Could not load report data.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    reportsRef.current = reports;
  }, [reports]);

  useEffect(
    () => () => reportsRef.current.forEach((report) => URL.revokeObjectURL(report.url)),
    [],
  );

  const handleGenerate = () => {
    if (isLoading || loadError) return;
    setIsGenerating(true);
    setMessage("");

    try {
      const period = new Date()
        .toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" })
        .slice(0, 7);
      const nextReports = [
        {
          title: "Savings report",
          filename: `hamro-samuh-savings-report-${period}.pdf`,
          url: URL.createObjectURL(generateSavingsPdf(savings)),
        },
        {
          title: "Loan report",
          filename: `hamro-samuh-loan-report-${period}.pdf`,
          url: URL.createObjectURL(generateLoansPdf(loans)),
        },
      ];
      setReports((previous) => {
        previous.forEach((report) => URL.revokeObjectURL(report.url));
        return nextReports;
      });
      setMessage("Savings and loan PDFs are ready to preview or download.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not generate the PDF reports.");
    } finally {
      setIsGenerating(false);
    }
  };

  const saveAndGenerateReport = (kind: "savings" | "loans") => {
    setIsGenerating(true);
    setMessage("");

    try {
      const period = new Date()
        .toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" })
        .slice(0, 7);
      const report = kind === "savings"
        ? {
            title: "Savings report",
            filename: `hamro-samuh-savings-report-${period}.pdf`,
            url: URL.createObjectURL(generateSavingsPdf(savings)),
          }
        : {
            title: "Loan report",
            filename: `hamro-samuh-loan-report-${period}.pdf`,
            url: URL.createObjectURL(generateLoansPdf(loans)),
          };

      setReports((current) => {
        const existing = current.find((item) => item.title === report.title);
        if (existing) URL.revokeObjectURL(existing.url);
        return [...current.filter((item) => item.title !== report.title), report];
      });
      setMessage(`${report.title} saved and regenerated with your latest edits.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not regenerate this PDF.");
    } finally {
      setIsGenerating(false);
    }
  };

  const updateSaving = (id: Saving["id"], field: keyof Saving, value: string) => {
    setSavings((current) => current.map((saving) => {
      if (saving.id !== id) return saving;
      const currentValue = saving[field];
      const nextValue = typeof currentValue === "number" ? Number(value) || 0 : value;
      return { ...saving, [field]: nextValue };
    }));
  };

  const updateLoan = (id: Loan["id"], field: keyof Loan, value: string) => {
    setLoans((current) => current.map((loan) => {
      if (loan.id !== id) return loan;
      const currentValue = loan[field];
      const nextValue = typeof currentValue === "number" ? Number(value) || 0 : value;
      return { ...loan, [field]: nextValue };
    }));
  };

  return (
    <section className="space-y-6 text-left" aria-label="Generate">
      <Card className="flex flex-col items-center rounded-2xl bg-white p-8 text-center">
        <Text as="h3" size="lg" weight="semibold" className="text-heading">
          Your generation workspace
        </Text>

        <Button
          className="mt-5 gap-2 !bg-emerald-600 px-6 text-white hover:!bg-emerald-700"
          onClick={handleGenerate}
          disabled={isGenerating || isLoading || Boolean(loadError)}
        >
          <Sparkles size={16} />
          {isLoading ? "Loading records..." : isGenerating ? "Generating..." : "Generate PDFs"}
        </Button>

        <Text as="p" size="sm" className="mt-3 text-emerald-700">
          {loadError || message}
        </Text>
        {!loadError && !isLoading && (
          <Text as="p" size="sm" className="mt-1 text-gray-500">
            Edit values directly in either table, then generate the PDFs to include your changes.
          </Text>
        )}
      </Card>

      <ReportTable
        title="Savings records"
        count={savings.length}
        action={(
          <Button type="button" size="sm" disabled={isLoading || isGenerating || Boolean(loadError)} onClick={() => saveAndGenerateReport("savings")}>
            {isGenerating ? "Saving PDF..." : "Save & Generate PDF"}
          </Button>
        )}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead><TableHead>Date</TableHead><TableHead>Member</TableHead>
              <TableHead>Group</TableHead><TableHead>Payment</TableHead><TableHead>Fine</TableHead>
              <TableHead>Fine paid</TableHead><TableHead>Interest</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {savings.map((saving) => (
              <TableRow key={saving.id}>
                <TableCell>{saving.id}</TableCell>
                <TableCell><EditInput ariaLabel={`Date for saving ${saving.id}`} type="date" value={saving.date.slice(0, 10)} onChange={(value) => updateSaving(saving.id, "date", value)} /></TableCell>
                <TableCell><EditInput ariaLabel={`Member for saving ${saving.id}`} value={saving.member} onChange={(value) => updateSaving(saving.id, "member", value)} /></TableCell>
                <TableCell><EditInput ariaLabel={`Group for saving ${saving.id}`} value={saving.group} onChange={(value) => updateSaving(saving.id, "group", value)} /></TableCell>
                <TableCell><EditInput ariaLabel={`Payment for saving ${saving.id}`} type="number" value={saving.payment} onChange={(value) => updateSaving(saving.id, "payment", value)} /></TableCell>
                <TableCell><EditInput ariaLabel={`Fine for saving ${saving.id}`} type="number" value={saving.fine} onChange={(value) => updateSaving(saving.id, "fine", value)} /></TableCell>
                <TableCell><EditInput ariaLabel={`Fine paid for saving ${saving.id}`} type="number" value={saving.finePaid} onChange={(value) => updateSaving(saving.id, "finePaid", value)} /></TableCell>
                <TableCell><EditInput ariaLabel={`Interest for saving ${saving.id}`} type="number" value={saving.interest} onChange={(value) => updateSaving(saving.id, "interest", value)} /></TableCell>
              </TableRow>
            ))}
            {!isLoading && savings.length === 0 && <EmptyRow colSpan={8} />}
          </TableBody>
        </Table>
      </ReportTable>

      <ReportTable
        title="Loan records"
        count={loans.length}
        action={(
          <Button type="button" size="sm" disabled={isLoading || isGenerating || Boolean(loadError)} onClick={() => saveAndGenerateReport("loans")}>
            {isGenerating ? "Saving PDF..." : "Save & Generate PDF"}
          </Button>
        )}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead><TableHead>Date</TableHead><TableHead>Member</TableHead>
              <TableHead>Status</TableHead><TableHead>Principal</TableHead><TableHead>EMI</TableHead>
              <TableHead>Remaining</TableHead><TableHead>Fine</TableHead><TableHead>Fine paid</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loans.map((loan) => (
              <TableRow key={loan.id}>
                <TableCell>{loan.id}</TableCell>
                <TableCell><EditInput ariaLabel={`Date for loan ${loan.id}`} type="date" value={loan.date.slice(0, 10)} onChange={(value) => updateLoan(loan.id, "date", value)} /></TableCell>
                <TableCell><EditInput ariaLabel={`Member for loan ${loan.id}`} value={loan.member} onChange={(value) => updateLoan(loan.id, "member", value)} /></TableCell>
                <TableCell>
                  <select aria-label={`Status for loan ${loan.id}`} className={editInputClass} value={loan.status} onChange={(event) => updateLoan(loan.id, "status", event.target.value)}>
                    <option>Active</option><option>Paid</option><option>Overdue</option>
                  </select>
                </TableCell>
                <TableCell><EditInput ariaLabel={`Principal for loan ${loan.id}`} type="number" value={loan.principal} onChange={(value) => updateLoan(loan.id, "principal", value)} /></TableCell>
                <TableCell><EditInput ariaLabel={`EMI for loan ${loan.id}`} type="number" value={loan.emi} onChange={(value) => updateLoan(loan.id, "emi", value)} /></TableCell>
                <TableCell><EditInput ariaLabel={`Remaining amount for loan ${loan.id}`} type="number" value={loan.remainingPrincipal} onChange={(value) => updateLoan(loan.id, "remainingPrincipal", value)} /></TableCell>
                <TableCell><EditInput ariaLabel={`Fine for loan ${loan.id}`} type="number" value={loan.fine} onChange={(value) => updateLoan(loan.id, "fine", value)} /></TableCell>
                <TableCell><EditInput ariaLabel={`Fine paid for loan ${loan.id}`} type="number" value={loan.finePaid} onChange={(value) => updateLoan(loan.id, "finePaid", value)} /></TableCell>
              </TableRow>
            ))}
            {!isLoading && loans.length === 0 && <EmptyRow colSpan={9} />}
          </TableBody>
        </Table>
      </ReportTable>

      {reports.length > 0 && (
        <div className="flex flex-col gap-6 2xl:flex-row">
          {reports.map((report) => (
            <Card
              key={report.filename}
              className="min-w-0 flex-1 overflow-hidden rounded-2xl bg-white !p-0"
            >
              <div className="flex items-center justify-between px-5 py-4">
                <Text as="h3" size="lg" weight="semibold">
                  {report.title}
                </Text>

                <a
                  href={report.url}
                  download={report.filename}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  <Download size={16} />
                  Download PDF
                </a>
              </div>

              <iframe src={report.url} title={report.title} className="h-[70vh] min-h-96 w-full bg-slate-100" />
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}

function ReportTable({
  title,
  count,
  action,
  children,
}: {
  title: string;
  count: number;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="overflow-hidden rounded-2xl bg-white !p-0">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <Text as="h3" size="lg" weight="semibold" className="text-heading">{title}</Text>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{count} records</span>
          {action}
        </div>
      </div>
      <div className="max-h-[34rem] overflow-auto">{children}</div>
    </Card>
  );
}

const editInputClass = "w-28 rounded-md border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20";

function EditInput({
  ariaLabel,
  type = "text",
  value,
  onChange,
}: {
  ariaLabel: string;
  type?: "text" | "date" | "number";
  value: string | number;
  onChange: (value: string) => void;
}) {
  return (
    <input
      aria-label={ariaLabel}
      type={type}
      min={type === "number" ? 0 : undefined}
      className={editInputClass}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function EmptyRow({ colSpan }: { colSpan: number }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="py-10 text-center text-gray-500">
        No records found.
      </TableCell>
    </TableRow>
  );
}

export default GeneratePage;
