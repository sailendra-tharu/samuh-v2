import type { Loan } from "@/data/loans";
import type { Saving } from "@/data/savings";

export function getNextMonthDate(date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const target = new Date(year, month, 1);
  const yearText = target.getFullYear();
  const monthText = String(target.getMonth() + 1).padStart(2, "0");

  return { iso: `${yearText}-${monthText}-01`, yearText, monthText };
}

export function prepareNextMonthSavings(records: Saving[]): Saving[] {
  const nextMonth = getNextMonthDate().iso.slice(0, 7);

  return records.map((record) => {
    const movedFine = record.fine;

    return {
      ...record,
      date: `${nextMonth}-01`,
      fine: 0,
      finePaid: record.finePaid + movedFine,
    };
  });
}

export function prepareNextMonthLoans(records: Loan[]): Loan[] {
  const nextMonth = getNextMonthDate().iso.slice(0, 7);

  return records.map((record) => {
    const movedFine = record.fine;

    return {
      ...record,
      date: `${nextMonth}-01`,
      fine: 0,
      finePaid: record.finePaid + movedFine,
    };
  });
}
