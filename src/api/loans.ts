
import { apiClient } from '@/lib/apiClient';
import { LoanSchema, type LoanInput } from '@/schema/loan';
import type { Loan as LoanRecord, LoanStatus } from '@/data/loans';

export type LoanPayload = LoanInput;

export type LoanResponse = {
  message?: string;
  data?: LoanRecord;
  loan?: LoanRecord;
};

export type LoanDeleteResponse = {
  message?: string;
};

export type PaginatedLoanResponse = {
  data: LoanRecord[];
  pagination: {
    offset: number;
    limit: number;
    rowCount: number;
  };
};

// Transform API loan data into frontend loan format
const mapLoan = (record: Record<string, unknown>): LoanRecord => {
  const member =
    typeof record.member === 'object' && record.member !== null
      ? record.member as Record<string, unknown>
      : undefined;

  const rawStatus = String(record.status ?? 'active').toLowerCase();

  const status: LoanStatus =
    rawStatus === 'completed' || rawStatus === 'paid'
      ? 'Paid'
      : rawStatus === 'defaulted' || rawStatus === 'overdue'
        ? 'Overdue'
        : 'Active';

  const principal = Number(record.principal_amount ?? record.principal) || 0;
  const paidPrincipal = Number(record.paid_principal ?? record.paidPrincipal) || 0;

  const validated = LoanSchema.parse({
    ...record,
    id: Number(record.id) || undefined,
    member_id: Number(record.member_id ?? record.memberId ?? member?.id),
    date: String(record.date ?? ''),
    term: Number.parseInt(String(record.term ?? ''), 10),
    status:
      rawStatus === 'paid'
        ? 'completed'
        : rawStatus === 'overdue'
          ? 'defaulted'
          : rawStatus,
    renewal: Number(record.renewal) || 0,
    renewal_paid: Number(record.renewal_paid ?? record.renewalPaid) || 0,
    description: String(record.description ?? ''),
    principal_amount: principal,
    fine: Number(record.fine) || 0,
    fine_paid: Number(record.fine_paid ?? record.finePaid) || 0,
    interest: Number(record.interest) || 0,
    emi: Number(record.emi) || 0,
    paid_principal: paidPrincipal,
    remaining_principal:
      Number(record.remaining_principal ?? record.remainingPrincipal) ||
      Math.max(principal - paidPrincipal, 0),
  });

  return {
    ...record,
    id: String(validated.id ?? ''),
    memberId: validated.member_id,
    member: String(
      record.member_name ??
      member?.name ??
      (typeof record.member === 'string' ? record.member : '')
    ),
    date: validated.date ?? '',
    term: `${validated.term} years`,
    status,
    renewal: validated.renewal,
    renewalPaid: validated.renewal_paid,
    description: validated.description ?? '',
    principal: validated.principal_amount,
    fine: validated.fine,
    finePaid: validated.fine_paid,
    interest: validated.interest,
    emi: validated.emi,
    paidPrincipal: validated.paid_principal,
    remainingPrincipal: validated.remaining_principal,
  } as LoanRecord;
};

// Get paginated loans
export const getLoans = async (
  offset = 0,
  limit = 10
): Promise<PaginatedLoanResponse> => {
  const { data } = await apiClient.get<PaginatedLoanResponse>(
    '/api/loan',
    { params: { offset, limit } }
  );

  return {
    data: data.data.map(mapLoan),
    pagination: data.pagination,
  };
};

// Create loan
export const createLoan = async (
  loanData: LoanPayload
): Promise<LoanResponse> => {
  const payload = LoanSchema.parse(loanData);
  const { data } = await apiClient.post<LoanResponse>('/api/loan', payload);
  return data;
};

// Update loan
export const updateLoan = async (
  id: string,
  loanData: LoanPayload
): Promise<LoanResponse> => {
  const payload = LoanSchema.parse(loanData);

  const { data } = await apiClient.put<LoanResponse>(
    `/api/loan/${encodeURIComponent(id)}`,
    payload
  );

  return data;
};

// Delete loan
export const deleteLoan = async (
  id: string
): Promise<LoanDeleteResponse> => {
  const { data } = await apiClient.delete<LoanDeleteResponse>(
    `/api/loan/${encodeURIComponent(id)}`
  );

  return data;
};
