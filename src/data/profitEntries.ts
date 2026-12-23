export type ProfitEntry = {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
};

export const PROFIT_ENTRIES_KEY = "samuh-profit-entries";
export const LOSS_ENTRIES_KEY = "samuh-loss-entries";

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

export const initialLossEntries: ProfitEntry[] = [
  {
    id: "L-001",
    date: "2025-11-08",
    category: "Operating expense",
    description: "Office supplies and stationery",
    amount: 1200,
  },
  {
    id: "L-002",
    date: "2025-11-14",
    category: "Administrative expense",
    description: "Monthly administrative costs",
    amount: 3500,
  },
  {
    id: "L-003",
    date: "2025-11-22",
    category: "Maintenance",
    description: "Office equipment maintenance",
    amount: 1800,
  },
];

function readEntries(key: string, fallback: ProfitEntry[]): ProfitEntry[] {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;

    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return fallback;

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
    return fallback;
  }
}

export function readProfitEntries(): ProfitEntry[] {
  return readEntries(PROFIT_ENTRIES_KEY, initialProfitEntries);
}

export function readLossEntries(): ProfitEntry[] {
  return readEntries(LOSS_ENTRIES_KEY, initialLossEntries);
}
