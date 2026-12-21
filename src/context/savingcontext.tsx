/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Saving } from "@/data/savings";

const CURRENT_SAVINGS_KEY = "samuh-current-savings-test-reset";
const PREVIOUS_SAVINGS_KEY = "samuh-previous-savings-test-reset";
const HAS_IMPORTED_SAVINGS_KEY = "samuh-has-imported-savings-test-reset";

function readSavings(key: string, fallback: Saving[]): Saving[] {
  try {
    if (typeof localStorage === "undefined") return fallback;
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;

    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as Saving[]) : fallback;
  } catch {
    return fallback;
  }
}

type SavingsContextType = {
  savingRows: Saving[];
  setSavingRows: React.Dispatch<React.SetStateAction<Saving[]>>;
  previousSavingRows: Saving[];
  setPreviousSavingRows: React.Dispatch<React.SetStateAction<Saving[]>>;
  hasImportedSavings: boolean;
  setHasImportedSavings: React.Dispatch<React.SetStateAction<boolean>>;
};

const SavingsContext = createContext<SavingsContextType | undefined>(undefined);

export function SavingsProvider({ children }: { children: ReactNode }) {
  const [savingRows, setSavingRows] = useState<Saving[]>(() =>
    readSavings(CURRENT_SAVINGS_KEY, []),
  );
  const [previousSavingRows, setPreviousSavingRows] = useState<Saving[]>(() =>
    readSavings(PREVIOUS_SAVINGS_KEY, []),
  );
  const [hasImportedSavings, setHasImportedSavings] = useState(() => {
    try {
      return (
        typeof localStorage !== "undefined" &&
        localStorage.getItem(HAS_IMPORTED_SAVINGS_KEY) === "true"
      );
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(CURRENT_SAVINGS_KEY, JSON.stringify(savingRows));
  }, [savingRows]);

  useEffect(() => {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(PREVIOUS_SAVINGS_KEY, JSON.stringify(previousSavingRows));
  }, [previousSavingRows]);

  useEffect(() => {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(HAS_IMPORTED_SAVINGS_KEY, String(hasImportedSavings));
  }, [hasImportedSavings]);

  return (
    <SavingsContext.Provider
      value={{
        savingRows,
        setSavingRows,
        previousSavingRows,
        setPreviousSavingRows,
        hasImportedSavings,
        setHasImportedSavings,
      }}
    >
      {children}
    </SavingsContext.Provider>
  );
}

export function useSavings() {
  const context = useContext(SavingsContext);

  if (!context) {
    throw new Error("useSavings must be used inside SavingsProvider");
  }

  return context;
}
