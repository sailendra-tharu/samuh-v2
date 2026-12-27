import { apiClient } from '@/lib/apiClient';
import { LoanSchema, type LoanInput } from '@/schema/loan';
import type { Loan as LoanRecord, LoanStatus } from '@/data/loans';

export type LoanPayload = LoanInput;

export type LoanResponse = { message?: string; data?: LoanRecord; loan?: LoanRecord };
export type LoanDeleteResponse = { message?: string };

export const createLoan = async (loanData: LoanPayload): Promise<LoanResponse> => {
  const payload = LoanSchema.parse(loanData);
  const { data } = await apiClient.post<LoanResponse>('/api/loan', payload);
  return data;
};

export const getLoans = async (): Promise<LoanRecord[]> => {
  const { data } = await apiClient.get<unknown>('/api/loan');
  const records = Array.isArray(data)
    ? data
    : typeof data === 'object' && data !== null && 'data' in data
      ? data.data
      : typeof data === 'object' && data !== null && 'loans' in data
        ? data.loans
        : [];

  if (!Array.isArray(records)) return [];

  return records.map((record) => {
    const loan = record as Record<string, unknown>;
    const member = typeof loan.member === 'object' && loan.member !== null
      ? loan.member as Record<string, unknown>
      : undefined;
    const rawStatus = String(loan.status ?? 'active').toLowerCase();
    const status = rawStatus === 'completed' || rawStatus === 'paid'
      ? 'Paid'
      : rawStatus === 'defaulted' || rawStatus === 'overdue'
        ? 'Overdue'
        : 'Active';
    const principal = Number(loan.principal_amount ?? loan.principal) || 0;
    const paidPrincipal = Number(loan.paid_principal ?? loan.paidPrincipal) || 0;
    const validated = LoanSchema.parse({
      ...loan,
      id: Number(loan.id) || undefined,
      member_id: Number(loan.member_id ?? loan.memberId ?? member?.id),
      date: String(loan.date ?? ''),
      term: Number.parseInt(String(loan.term ?? ''), 10),
      status: rawStatus === 'paid' ? 'completed' : rawStatus === 'overdue' ? 'defaulted' : rawStatus,
      renewal: Number(loan.renewal) || 0,
      renewal_paid: Number(loan.renewal_paid ?? loan.renewalPaid) || 0,
      description: loan.description == null ? '' : String(loan.description),
      principal_amount: principal,
      fine: Number(loan.fine) || 0,
      fine_paid: Number(loan.fine_paid ?? loan.finePaid) || 0,
      interest: Number(loan.interest) || 0,
      emi: Number(loan.emi) || 0,
      paid_principal: paidPrincipal,
      remaining_principal: Number(loan.remaining_principal ?? loan.remainingPrincipal) || Math.max(principal - paidPrincipal, 0),
    });

    return {
      ...loan,
      id: String(validated.id ?? ''),
      memberId: validated.member_id,
      member: String(loan.member_name ?? member?.name ?? (typeof loan.member === 'string' ? loan.member : '')),
      date: validated.date ?? '',
      term: `${validated.term} years`,
      status: status as LoanStatus,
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
  });
};

export const updateLoan = async (id: string, loanData: LoanPayload): Promise<LoanResponse> => {
  const payload = LoanSchema.parse(loanData);
  const { data } = await apiClient.put<LoanResponse>(
    `/api/loan/${encodeURIComponent(id)}`,
    payload,
  );
  return data;
};

export const deleteLoan = async (id: string): Promise<LoanDeleteResponse> => {
  const { data } = await apiClient.delete<LoanDeleteResponse>(`/api/loan/${encodeURIComponent(id)}`);
  return data;
};
