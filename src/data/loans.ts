export type LoanStatus = "Active" | "Paid" | "Overdue";

export type Loan = {
  id: string;
  member: string;
  date: string;
  term: string;
  status: LoanStatus;
  renewal: number;
  renewalPaid: number;
  description: string;
  principal: number;
  fine: number;
  finePaid: number;
  interest: number;
  emi: number;
  paidPrincipal: number;
  remainingPrincipal: number;
  _historyBatch?: string;
};

export const loans: Loan[] = [
  { id: "LN-001", member: "Aarav Sharma", date: "2025-02-12", term: "12 months", status: "Active", renewal: 0, renewalPaid: 0, description: "Emergency loan", principal: 50000, fine: 0, finePaid: 0, interest: 1250, emi: 5417, paidPrincipal: 17500, remainingPrincipal: 32500 },
  { id: "LN-002", member: "Sita Karki", date: "2025-03-03", term: "10 months", status: "Active", renewal: 1, renewalPaid: 1, description: "Education loan", principal: 30000, fine: 0, finePaid: 0, interest: 750, emi: 3750, paidPrincipal: 15000, remainingPrincipal: 15000 },
  { id: "LN-003", member: "Rohan Thapa", date: "2025-01-18", term: "8 months", status: "Overdue", renewal: 0, renewalPaid: 0, description: "Medical loan", principal: 20000, fine: 500, finePaid: 250, interest: 600, emi: 3100, paidPrincipal: 2000, remainingPrincipal: 18000 },
  { id: "LN-004", member: "Nisha Gurung", date: "2024-12-07", term: "12 months", status: "Active", renewal: 0, renewalPaid: 0, description: "Home improvement loan", principal: 75000, fine: 0, finePaid: 0, interest: 1875, emi: 8125, paidPrincipal: 50000, remainingPrincipal: 25000 },
  { id: "LN-005", member: "Bibek Rai", date: "2024-05-21", term: "6 months", status: "Paid", renewal: 0, renewalPaid: 0, description: "Small business loan", principal: 25000, fine: 0, finePaid: 0, interest: 0, emi: 4167, paidPrincipal: 25000, remainingPrincipal: 0 },
  { id: "LN-006", member: "Anita Basnet", date: "2025-06-14", term: "12 months", status: "Active", renewal: 1, renewalPaid: 0, description: "Agriculture loan", principal: 40000, fine: 0, finePaid: 0, interest: 1000, emi: 4333, paidPrincipal: 12000, remainingPrincipal: 28000 },
  { id: "LN-007", member: "Suman Adhikari", date: "2025-04-02", term: "6 months", status: "Overdue", renewal: 0, renewalPaid: 0, description: "Personal loan", principal: 15000, fine: 300, finePaid: 0, interest: 450, emi: 2950, paidPrincipal: 6000, remainingPrincipal: 9000 },
  { id: "LN-008", member: "Puja Tamang", date: "2024-08-19", term: "12 months", status: "Paid", renewal: 0, renewalPaid: 0, description: "Education loan", principal: 35000, fine: 0, finePaid: 0, interest: 0, emi: 2917, paidPrincipal: 35000, remainingPrincipal: 0 },
  { id: "LN-009", member: "Kiran Shrestha", date: "2025-09-11", term: "15 months", status: "Active", renewal: 0, renewalPaid: 0, description: "Home repair loan", principal: 60000, fine: 0, finePaid: 0, interest: 1500, emi: 5500, paidPrincipal: 20000, remainingPrincipal: 40000 },
  { id: "LN-010", member: "Mina Lama", date: "2025-10-05", term: "10 months", status: "Active", renewal: 0, renewalPaid: 0, description: "Business loan", principal: 25000, fine: 0, finePaid: 0, interest: 625, emi: 3125, paidPrincipal: 12500, remainingPrincipal: 12500 },
  { id: "LN-011", member: "Deepak Bhandari", date: "2024-11-23", term: "8 months", status: "Overdue", renewal: 1, renewalPaid: 0, description: "Medical loan", principal: 20000, fine: 400, finePaid: 200, interest: 500, emi: 3000, paidPrincipal: 15000, remainingPrincipal: 5000 },
  { id: "LN-012", member: "Rita KC", date: "2025-12-09", term: "12 months", status: "Active", renewal: 0, renewalPaid: 0, description: "Household loan", principal: 45000, fine: 0, finePaid: 0, interest: 1125, emi: 4875, paidPrincipal: 15000, remainingPrincipal: 30000 },
];
