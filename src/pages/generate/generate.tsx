import { useEffect, useState } from "react";
import autoTable from "jspdf-autotable";
import { jsPDF } from "jspdf";
import { Download, FilePenLine, RefreshCw, Settings, Sparkles } from "lucide-react";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DateInput } from "@/components/ui/date-input";
import type { Loan } from "@/data/loans";
import type { Saving } from "@/data/savings";
import { useLoans } from "@/context/loancontext";
import { useSavings } from "@/context/savingcontext";

const formatAmount = (amount: number) => amount.toLocaleString("en-US");

function addReportHeader(document: jsPDF, title: string) {
  document.setFontSize(18);
  document.setTextColor(15, 23, 42);
  document.text(`Hamro Samuh - ${title} Report`, 14, 18);
  document.setFontSize(9);
  document.setTextColor(100, 116, 139);
  document.text(`Generated: ${new Date().toLocaleString()}`, 14, 25);
}

function generateSavingsPdf(records: Saving[]): Blob {
  const document = new jsPDF({ orientation: "landscape" });
  addReportHeader(document, "Savings");

  autoTable(document, {
    startY: 32,
    head: [
      [
        "ID",
        "Date",
        "Member",
        "Group",
        "New member",
        "Description",
        "Fine",
        "Fine paid",
        "Payment",
        "Interest",
      ],
    ],
    body: records.map((saving) => [
      saving.id,
      saving.date,
      saving.member,
      saving.group,
      saving.newMember ? "Yes" : "No",
      saving.description,
      formatAmount(saving.fine),
      formatAmount(saving.finePaid),
      formatAmount(saving.payment),
      formatAmount(saving.interest),
    ]),
    theme: "grid",
    styles: { fontSize: 11, cellPadding: 4 },
    headStyles: { fillColor: [5, 150, 105] },
    margin: { left: 14, right: 14 },
  });

  return document.output("blob");
}

function generateLoansPdf(records: Loan[]): Blob {
  const document = new jsPDF({ orientation: "landscape" });
  addReportHeader(document, "Loan");

  autoTable(document, {
    startY: 32,
    head: [
      [
        "ID",
        "Date",
        "Member",
        "Term",
        "Status",
        "Renewal",
        "Renewal paid",
        "Description",
        "Principal",
        "Fine",
        "Fine paid",
        "Interest",
        "EMI",
        "Paid principal",
        "Remaining principal",
      ],
    ],
    body: records.map((loan) => [
      loan.id,
      loan.date,
      loan.member,
      loan.term,
      loan.status,
      String(loan.renewal),
      String(loan.renewalPaid),
      loan.description,
      formatAmount(loan.principal),
      formatAmount(loan.fine),
      formatAmount(loan.finePaid),
      formatAmount(loan.interest),
      formatAmount(loan.emi),
      formatAmount(loan.paidPrincipal),
      formatAmount(loan.remainingPrincipal),
    ]),
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3, overflow: "linebreak" },
    headStyles: { fillColor: [5, 150, 105] },
    margin: { left: 10, right: 10 },
  });

  return document.output("blob");
}

type GeneratedReport = {
  kind: "savings" | "loans";
  title: string;
  filename: string;
  url: string;
};

type SavingField = keyof Saving;
type LoanField = keyof Loan;

function SavingEditor({
  records,
  onChange,
}: {
  records: Saving[];
  onChange: (index: number, field: SavingField, value: string) => void;
}) {
  const fields: { key: SavingField; label: string }[] = [
    { key: "id", label: "ID" },
    { key: "date", label: "Date" },
    { key: "member", label: "Member" },
    { key: "group", label: "Group" },
    { key: "newMember", label: "New member" },
    { key: "description", label: "Description" },
    { key: "fine", label: "Fine" },
    { key: "finePaid", label: "Fine paid" },
    { key: "payment", label: "Payment" },
    { key: "interest", label: "Interest" },
  ];

  return (
    <div className="max-h-[520px] space-y-3 overflow-y-auto border-b border-slate-100 bg-slate-50 p-4">
      {records.map((record, index) => (
        <div
          key={`${record.id}-${index}`}
          className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {fields.map(({ key, label }) => (
            <label key={key} className="space-y-1 text-xs font-medium text-slate-600">
              <span>{label}</span>
              {key === "newMember" ? (
                <Select
                  value={String(record[key])}
                  onChange={(event) => onChange(index, key, event.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </Select>
              ) : key === "date" ? (
                <DateInput
                  value={String(record[key])}
                  onChange={(value) => onChange(index, key, value)}
                  className="h-10 w-full"
                />
              ) : (
                <Input
                  type={typeof record[key] === "number" ? "number" : "text"}
                  min={typeof record[key] === "number" ? 0 : undefined}
                  value={String(record[key])}
                  onChange={(event) => onChange(index, key, event.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                />
              )}
            </label>
          ))}
        </div>
      ))}
    </div>
  );
}

function LoanEditor({
  records,
  onChange,
}: {
  records: Loan[];
  onChange: (index: number, field: LoanField, value: string) => void;
}) {
  const fields: { key: LoanField; label: string }[] = [
    { key: "id", label: "ID" },
    { key: "date", label: "Date" },
    { key: "member", label: "Member" },
    { key: "term", label: "Term" },
    { key: "status", label: "Status" },
    { key: "renewal", label: "Renewal" },
    { key: "renewalPaid", label: "Renewal paid" },
    { key: "description", label: "Description" },
    { key: "principal", label: "Principal" },
    { key: "fine", label: "Fine" },
    { key: "finePaid", label: "Fine paid" },
    { key: "interest", label: "Interest" },
    { key: "emi", label: "EMI" },
    { key: "paidPrincipal", label: "Paid principal" },
    { key: "remainingPrincipal", label: "Remaining principal" },
  ];

  return (
    <div className="max-h-[520px] space-y-3 overflow-y-auto border-b border-slate-100 bg-slate-50 p-4">
      {records.map((record, index) => (
        <div
          key={`${record.id}-${index}`}
          className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {fields.map(({ key, label }) => (
            <label key={key} className="space-y-1 text-xs font-medium text-slate-600">
              <span>{label}</span>
              {key === "status" ? (
                <Select
                  value={record.status}
                  onChange={(event) => onChange(index, key, event.target.value)}
                >
                  <option>Active</option>
                  <option>Paid</option>
                  <option>Overdue</option>
                </Select>
              ) : key === "date" ? (
                <DateInput
                  value={String(record[key])}
                  onChange={(value) => onChange(index, key, value)}
                  className="h-10 w-full"
                />
              ) : (
                <Input
                  type={typeof record[key] === "number" ? "number" : "text"}
                  min={typeof record[key] === "number" ? 0 : undefined}
                  value={String(record[key])}
                  onChange={(event) => onChange(index, key, event.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                />
              )}
            </label>
          ))}
        </div>
      ))}
    </div>
  );
}

function GeneratePage() {
  const { savingRows } = useSavings();
  const { loanRows } = useLoans();
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState("");
  const [reports, setReports] = useState<GeneratedReport[]>([]);
  const [draftSavings, setDraftSavings] = useState<Saving[]>([]);
  const [draftLoans, setDraftLoans] = useState<Loan[]>([]);
  const [editingKind, setEditingKind] = useState<GeneratedReport["kind"] | null>(null);

  useEffect(
    () => () => {
      reports.forEach((report) => URL.revokeObjectURL(report.url));
    },
    [reports],
  );

  const handleGenerate = () => {
    setIsGenerating(true);
    setMessage("");

    try {
      const generatedReports = [
        {
          title: "Savings report",
          kind: "savings" as const,
          filename: "hamro-samuh-savings-report.pdf",
          blob: generateSavingsPdf(savingRows),
        },
        {
          title: "Loan report",
          kind: "loans" as const,
          filename: "hamro-samuh-loan-report.pdf",
          blob: generateLoansPdf(loanRows),
        },
      ].map(({ kind, title, filename, blob }) => ({
        kind,
        title,
        filename,
        url: URL.createObjectURL(blob),
      }));

      setReports(generatedReports);
      setMessage("Savings and loan PDF reports are ready to preview or download.");
    } catch {
      setMessage("Could not generate the PDF reports. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const beginEditing = (kind: GeneratedReport["kind"]) => {
    setDraftSavings(savingRows.map((record) => ({ ...record })));
    setDraftLoans(loanRows.map((record) => ({ ...record })));
    setEditingKind(kind);
  };

  const updateSaving = (index: number, field: SavingField, value: string) => {
    setDraftSavings((records) =>
      records.map((record, rowIndex) => {
        if (rowIndex !== index) return record;
        const currentValue = record[field];
        const nextValue =
          typeof currentValue === "number"
            ? Number(value) || 0
            : field === "newMember"
              ? value === "true"
              : value;
        return { ...record, [field]: nextValue } as Saving;
      }),
    );
  };

  const updateLoan = (index: number, field: LoanField, value: string) => {
    setDraftLoans((records) =>
      records.map((record, rowIndex) => {
        if (rowIndex !== index) return record;
        const currentValue = record[field];
        const nextValue = typeof currentValue === "number" ? Number(value) || 0 : value;
        return { ...record, [field]: nextValue } as Loan;
      }),
    );
  };

  const saveEdits = (kind: GeneratedReport["kind"]) => {
    const blob =
      kind === "savings" ? generateSavingsPdf(draftSavings) : generateLoansPdf(draftLoans);
    const url = URL.createObjectURL(blob);
    const reportToUpdate = reports.find((report) => report.kind === kind);
    if (!reportToUpdate) return;

    setReports((currentReports) =>
      currentReports.map((report) => (report.kind === kind ? { ...report, url } : report)),
    );
    setEditingKind(null);
    setMessage(`${reportToUpdate.title} updated. Download the updated PDF when ready.`);
  };

  return (
    <section className="space-y-6 text-left" aria-label="Generate">
      <Card className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center shadow-sm">
        <span className="relative mb-4 grid size-20 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <RefreshCw
            className="absolute inset-0 size-20 animate-[spin_12s_linear_infinite]"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          <Settings
            className="relative size-10 fill-emerald-200"
            strokeWidth={2.4}
            aria-hidden="true"
          />
        </span>
        <Text as="h3" size="lg" weight="semibold" className="text-heading">
          Your generation workspace
        </Text>
        <Text className="mt-2 max-w-md text-sm leading-6 text-gray-500">
          Download the current savings and loan records as separate PDF reports.
        </Text>
        <Button
          className="mt-5 gap-2 !bg-emerald-600 px-6 text-white hover:!bg-emerald-700 focus-visible:!ring-emerald-500"
          onClick={handleGenerate}
          disabled={isGenerating}
          aria-busy={isGenerating}
        >
          <Sparkles size={16} aria-hidden="true" />
          {isGenerating ? "Generating..." : "Generate"}
        </Button>
        <Text as="p" size="sm" className="mt-3 min-h-5 text-emerald-700" aria-live="polite">
          {message}
        </Text>
      </Card>

      {reports.length > 0 && (
        <div className="flex flex-col gap-6 2xl:flex-row" aria-label="Generated PDF reports">
          {reports.map((report) => (
            <Card
              key={report.filename}
              className="min-w-0 flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white !p-0 shadow-sm"
            >
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
                <Text as="h3" size="lg" weight="semibold" className="text-heading">
                  {report.title}
                </Text>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-2 !border-emerald-200 !px-3 !py-2 text-sm !text-emerald-700 hover:!bg-emerald-50"
                    onClick={() =>
                      editingKind === report.kind ? setEditingKind(null) : beginEditing(report.kind)
                    }
                  >
                    <FilePenLine size={16} aria-hidden="true" />
                    {editingKind === report.kind ? "Close editor" : "Edit"}
                  </Button>
                  <a
                    href={report.url}
                    download={report.filename}
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                  >
                    <Download size={16} aria-hidden="true" />
                    Download PDF
                  </a>
                </div>
              </div>
              {editingKind === report.kind && (
                <>
                  {report.kind === "savings" ? (
                    <SavingEditor records={draftSavings} onChange={updateSaving} />
                  ) : (
                    <LoanEditor records={draftLoans} onChange={updateLoan} />
                  )}
                  <div className="flex justify-end gap-2 border-b border-slate-100 px-5 py-3">
                    <Button type="button" variant="outline" onClick={() => setEditingKind(null)}>
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      className="!bg-emerald-600 text-white hover:!bg-emerald-700"
                      onClick={() => saveEdits(report.kind)}
                    >
                      Save changes & update PDF
                    </Button>
                  </div>
                </>
              )}
              <iframe
                src={`${report.url}#toolbar=0&navpanes=0&sidebar=0&scrollbar=0&zoom=page-width`}
                title={report.title}
                className="h-[min(90vh,1200px)] min-h-[800px] w-full bg-slate-100"
              />
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}

export default GeneratePage;
