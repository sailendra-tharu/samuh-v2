export type ProfitEntry = {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
};

export const PROFIT_ENTRIES_KEY = "samuh-profit-entries";

export const initialProfitEntries: ProfitEntry[] = [
  {
    id: "P-001",
    date: "2025-11-12",
    category: "Loan interest",
    description: "Interest received from loan repayments",
    amount: 1250,
  },
  {
    id: "P-002",
    date: "2025-11-19",
    category: "Investment return",
    description: "Quarterly return from community investment",
    amount: 5000,
  },
  {
    id: "P-003",
    date: "2025-11-21",
    category: "Service fee",
    description: "Account service fees collected",
    amount: 750,
  },
  {
    id: "P-004",
    date: "2025-11-25",
    category: "Loan interest",
    description: "Interest received from loan repayments",
    amount: 2250,
  },
];

export function readProfitEntries(): ProfitEntry[] {
  try {
    const stored = localStorage.getItem(PROFIT_ENTRIES_KEY);
    if (!stored) return initialProfitEntries;

    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return initialProfitEntries;

    return parsed.filter(
      (entry): entry is ProfitEntry =>
        typeof entry === "object" &&
        entry !== null &&
        typeof entry.id === "string" &&
        typeof entry.date === "string" &&
        typeof entry.category === "string" &&
        typeof entry.description === "string" &&
        typeof entry.amount === "number",
    );
  } catch {
    return initialProfitEntries;
  }
}
