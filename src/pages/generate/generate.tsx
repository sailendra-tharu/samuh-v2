import { useEffect, useState } from "react";
import { Download, FilePenLine, RefreshCw, Settings, Sparkles } from "lucide-react";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import type { Loan } from "@/data/loans";
import type { Saving } from "@/data/savings";
import { useGetSavings } from "@/hook/savings";
import { useGetLoans } from "@/hook/loans";
import { useGetMembers } from "@/hook/members";
import { readDepartedMemberIds } from "@/lib/departedMembers";
import {
  LoanEditor,
  SavingEditor,
  type LoanField,
  type SavingField,
} from "./report-editors";
import { generateLoansPdf, generateSavingsPdf } from "./report-pdf";
import {
  getNextMonthDate,
  prepareNextMonthLoans,
  prepareNextMonthSavings,
} from "./report-period";

type GeneratedReport = {
  kind: "savings" | "loans";
  title: string;
  filename: string;
  url: string;
};

function GeneratePage() {
  const { data: paginatedSavings } = useGetSavings(1, 1000);
  const { data: paginatedLoans } = useGetLoans(0, 1000);
  const { data: paginatedMembers } = useGetMembers(1, 1000);
  const savingRows = paginatedSavings?.data ?? [];
  const loanData = paginatedLoans?.data ?? [];
  const memberRecords = paginatedMembers?.data ?? [];
  const loanRows = loanData.map((loan) => {
    const member = memberRecords.find((record) => record.id === loan.memberId);
    return member ? { ...loan, member: member.name } : loan;
  });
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
      const departedNames = new Set(
        memberRecords
          .filter((member) => readDepartedMemberIds().includes(String(member.id)))
          .map((member) => member.name.trim().toLocaleLowerCase()),
      );
      const activeSavings = savingRows.filter(
        (record) => !departedNames.has(record.member.trim().toLocaleLowerCase()),
      );
      const activeLoans = loanRows.filter(
        (record) => !departedNames.has(record.member.trim().toLocaleLowerCase()),
      );
      const nextMonthSavings = prepareNextMonthSavings(activeSavings);
      const nextMonthLoans = prepareNextMonthLoans(activeLoans);
      const { iso: nextMonthIso } = getNextMonthDate();
      const period = nextMonthIso.slice(0, 7);

      setDraftSavings(nextMonthSavings);
      setDraftLoans(nextMonthLoans);

      const generatedReports = [
        {
          title: "Savings report",
          kind: "savings" as const,
          filename: `hamro-samuh-savings-report-${period}.pdf`,
          blob: generateSavingsPdf(nextMonthSavings),
        },
        {
          title: "Loan report",
          kind: "loans" as const,
          filename: `hamro-samuh-loan-report-${period}.pdf`,
          blob: generateLoansPdf(nextMonthLoans),
        },
      ].map(({ kind, title, filename, blob }) => ({
        kind,
        title,
        filename,
        url: URL.createObjectURL(blob),
      }));

      setReports(generatedReports);
      setMessage(`Savings and loan PDF reports for ${period} are ready to preview or download. Unpaid fines were moved to fine paid.`);
    } catch {
      setMessage("Could not generate the PDF reports. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const beginEditing = (kind: GeneratedReport["kind"]) => {
    const departedIds = new Set(readDepartedMemberIds());
    const departedNames = new Set(
      memberRecords
        .filter((member) => departedIds.has(String(member.id)))
        .map((member) => member.name.trim().toLocaleLowerCase()),
    );
    setDraftSavings(
      prepareNextMonthSavings(
        savingRows.filter((record) => !departedNames.has(record.member.trim().toLocaleLowerCase())),
      ),
    );
    setDraftLoans(
      prepareNextMonthLoans(
        loanRows.filter((record) => !departedNames.has(record.member.trim().toLocaleLowerCase())),
      ),
    );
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
        if (field !== "emi" || typeof nextValue !== "number") {
          return { ...record, [field]: nextValue } as Loan;
        }

        const previousEmi = record.emi;
        const remainingPrincipal = Math.max(
          record.remainingPrincipal + previousEmi - nextValue,
          0,
        );
        const interest =
          remainingPrincipal <= 50_000
            ? remainingPrincipal * 0.0075
            : 50_000 * 0.0075 + (remainingPrincipal - 50_000) * 0.01;

        return {
          ...record,
          emi: nextValue,
          paidPrincipal: Math.max(record.paidPrincipal - previousEmi + nextValue, 0),
          remainingPrincipal,
          interest: Math.round(interest * 100) / 100,
        };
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
          {isGenerating ? "Generating..." : "Generate Next Month"}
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
