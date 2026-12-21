/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Loan } from "@/data/loans";

const CURRENT_LOANS_KEY = "samuh-current-loans-test-reset";
const PREVIOUS_LOANS_KEY = "samuh-previous-loans-test-reset";
const HAS_IMPORTED_LOANS_KEY = "samuh-has-imported-loans-test-reset";

function readLoans(key: string, fallback: Loan[]): Loan[] {
  try {
    if (typeof localStorage === "undefined") return fallback;
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as Loan[]) : fallback;
  } catch {
    return fallback;
  }
}

type LoanContextValue = {
  loanRows: Loan[];
  setLoanRows: React.Dispatch<React.SetStateAction<Loan[]>>;
  previousLoanRows: Loan[];
  setPreviousLoanRows: React.Dispatch<React.SetStateAction<Loan[]>>;
  hasImportedLoans: boolean;
  setHasImportedLoans: React.Dispatch<React.SetStateAction<boolean>>;
};

const LoanContext = createContext<LoanContextValue | undefined>(undefined);

export function LoanProvider({ children }: { children: ReactNode }) {
  const [loanRows, setLoanRows] = useState<Loan[]>(() => readLoans(CURRENT_LOANS_KEY, []));
  const [previousLoanRows, setPreviousLoanRows] = useState<Loan[]>(() =>
    readLoans(PREVIOUS_LOANS_KEY, []),
  );
  const [hasImportedLoans, setHasImportedLoans] = useState(() => {
    try {
      return (
        typeof localStorage !== "undefined" &&
        localStorage.getItem(HAS_IMPORTED_LOANS_KEY) === "true"
      );
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof localStorage !== "undefined")
      localStorage.setItem(CURRENT_LOANS_KEY, JSON.stringify(loanRows));
  }, [loanRows]);

  useEffect(() => {
    if (typeof localStorage !== "undefined")
      localStorage.setItem(PREVIOUS_LOANS_KEY, JSON.stringify(previousLoanRows));
  }, [previousLoanRows]);

  useEffect(() => {
    if (typeof localStorage !== "undefined")
      localStorage.setItem(HAS_IMPORTED_LOANS_KEY, String(hasImportedLoans));
  }, [hasImportedLoans]);

  return (
    <LoanContext.Provider
      value={{
        loanRows,
        setLoanRows,
        previousLoanRows,
        setPreviousLoanRows,
        hasImportedLoans,
        setHasImportedLoans,
      }}
    >
      {children}
    </LoanContext.Provider>
  );
}

export function useLoans() {
  const context = useContext(LoanContext);
  if (!context) throw new Error("useLoans must be used inside LoanProvider");
  return context;
}
