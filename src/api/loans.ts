import { apiClient, apiRoute } from '@/lib/apiClient';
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
  pagination?: {
    offset?: number;
    limit?: number;
    rowCount?: number;
    totalItems?: number;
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

const extractReportRecords = (payload: unknown, keys: string[]): Record<string, unknown>[] => {
  if (Array.isArray(payload)) {
    return payload as Record<string, unknown>[];
  }

  if (typeof payload !== 'object' || payload === null) {
    throw new Error('The loan report response has an invalid format.');
  }

  const response = payload as Record<string, unknown>;
  for (const key of ['data', 'rows', ...keys, 'report']) {
    const value = response[key];
    if (Array.isArray(value)) {
      return value as Record<string, unknown>[];
    }
    if (typeof value === 'object' && value !== null) {
      try {
        return extractReportRecords(value, keys);
      } catch {
        // Continue checking alternate response fields.
      }
    }
  }

  throw new Error('The loan report response did not contain report rows.');
};

export const getLoansReport = async (): Promise<LoanRecord[]> => {
  const { data } = await apiClient.get<unknown>(apiRoute('/generate/loan-report'));
  return extractReportRecords(data, ['loans', 'loanReport']).map(mapLoan);
};

// Get paginated loans
export const getLoans = async (
  offset = 0,
  limit = 10
): Promise<PaginatedLoanResponse> => {
  const { data } = await apiClient.get<unknown>(
    '/api/loan',
    { params: { offset, limit } }
  );

  if (Array.isArray(data)) {
    return {
      data: data.map((record) => mapLoan(record as Record<string, unknown>)),
      pagination: { offset, limit, rowCount: data.length, totalItems: data.length },
    };
  }

  if (typeof data === 'object' && data !== null && 'data' in data) {
    const response = data as {
      data: Record<string, unknown>[];
      pagination?: PaginatedLoanResponse['pagination'];
    };
    const records = Array.isArray(response.data) ? response.data : [];
    const mapped = records.map(mapLoan);
    const rowCount =
      response.pagination?.rowCount ??
      response.pagination?.totalItems ??
      mapped.length;

    return {
      data: mapped,
      pagination: {
        ...response.pagination,
        offset,
        limit,
        rowCount,
        totalItems: rowCount,
      },
    };
  }

  return {
    data: [],
    pagination: { offset, limit, rowCount: 0, totalItems: 0 },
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
