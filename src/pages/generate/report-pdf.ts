import autoTable from "jspdf-autotable";
import { jsPDF } from "jspdf";

import type { Loan } from "@/data/loans";
import type { Saving } from "@/data/savings";

function formatAmount(value: number) {
  return Number(value || 0).toLocaleString("en-IN");
}

function createDocument(title: string) {
  const document = new jsPDF({ orientation: "landscape" });
  document.setFontSize(18);
  document.setTextColor(15, 23, 42);
  document.text(`Hamro Samuh - ${title}`, 14, 18);
  document.setFontSize(9);
  document.setTextColor(100, 116, 139);
  document.text(`Generated: ${new Date().toLocaleString()}`, 14, 25);
  return document;
}

export function generateSavingsPdf(records: Saving[]) {
  const document = createDocument("Savings Report");
  autoTable(document, {
    startY: 32,
    head: [["ID", "Date", "Member", "Group", "Payment", "Fine", "Fine paid", "Interest"]],
    body: records.map((saving) => [
      saving.id,
      saving.date,
      saving.member,
      saving.group,
      formatAmount(saving.payment),
      formatAmount(saving.fine),
      formatAmount(saving.finePaid),
      formatAmount(saving.interest),
    ]),
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [5, 150, 105] },
    margin: { left: 14, right: 14 },
  });
  return document.output("blob");
}

export function generateLoansPdf(records: Loan[]) {
  const document = createDocument("Loan Report");
  autoTable(document, {
    startY: 32,
    head: [["ID", "Date", "Member", "Status", "Principal", "EMI", "Remaining", "Fine", "Fine paid"]],
    body: records.map((loan) => [
      loan.id,
      loan.date,
      loan.member,
      loan.status,
      formatAmount(loan.principal),
      formatAmount(loan.emi),
      formatAmount(loan.remainingPrincipal),
      formatAmount(loan.fine),
      formatAmount(loan.finePaid),
    ]),
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [5, 150, 105] },
    margin: { left: 14, right: 14 },
  });
  return document.output("blob");
}
