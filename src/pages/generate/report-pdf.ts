import autoTable from "jspdf-autotable";
import { jsPDF } from "jspdf";

import type { Loan } from "@/data/loans";
import type { Saving } from "@/data/savings";

const formatAmount = (amount: number) => amount.toLocaleString("en-US");

function addReportHeader(document: jsPDF, title: string) {
  document.setFontSize(18);
  document.setTextColor(15, 23, 42);
  document.text(`Hamro Samuh - ${title} Report`, 14, 18);
  document.setFontSize(9);
  document.setTextColor(100, 116, 139);
  document.text(`Generated: ${new Date().toLocaleString()}`, 14, 25);
}

export function generateSavingsPdf(records: Saving[]): Blob {
  const document = new jsPDF({ orientation: "landscape" });
  addReportHeader(document, "Savings");

  autoTable(document, {
    startY: 32,
    head: [[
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
    ]],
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

export function generateLoansPdf(records: Loan[]): Blob {
  const document = new jsPDF({ orientation: "landscape" });
  addReportHeader(document, "Loan");

  autoTable(document, {
    startY: 32,
    head: [[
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
    ]],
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
