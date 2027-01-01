import { apiClient } from '@/lib/apiClient';

export type InvestmentRecord = {
  id: string;
  date: string;
  investor: string;
  investmentAmount: number;
  returnAmount: number;
  description: string;
  charge: number;
  status: string;
};

export type InvestmentPayload = {
  date: string;
  investor: string;
  investment_amount: number;
  return: number;
  description: string;
  charge: number;
  status: string;
};

export type InvestmentResponse = {
  message?: string;
  data?: unknown;
  investment?: unknown;
};

export type InvestmentDeleteResponse = { message?: string };

type InvestmentListResponse = {
  data: InvestmentRecord[];
  pagination?: {
    page?: number;
    limit?: number;
    totalItems?: number;
    totalPages?: number;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
  };
};

const mapInvestment = (record: Record<string, unknown>): InvestmentRecord => ({
  id: String(record.id ?? ''),
  date: String(record.date ?? '').slice(0, 10),
  investor: String(record.investor ?? ''),
  investmentAmount: Number(record.investment_amount ?? record.investmentAmount) || 0,
  returnAmount: Number(record.return ?? record.return_amount ?? record.returnAmount) || 0,
  description: String(record.description ?? ''),
  charge: Number(record.charge) || 0,
  status: String(record.status ?? 'pending').toLowerCase(),
});

const parseListResponse = (response: unknown, page: number, limit: number): InvestmentListResponse => {
  if (Array.isArray(response)) {
    return {
      data: response.map((record) => mapInvestment(record as Record<string, unknown>)),
      pagination: { page, limit },
    };
  }

  if (typeof response === 'object' && response !== null && 'data' in response) {
    const result = response as {
      data: unknown;
      pagination?: InvestmentListResponse['pagination'];
    };
    const rows = Array.isArray(result.data) ? result.data : [];
    const mapped = rows.map((record) => mapInvestment(record as Record<string, unknown>));
    const totalItems = result.pagination?.totalItems;

    return {
      data: mapped,
      pagination: {
        ...result.pagination,
        page,
        limit,
        totalItems,
      },
    };
  }

  return { data: [], pagination: { page, limit } };
};

export const getInvestments = async (page = 1, limit = 100): Promise<InvestmentListResponse> => {
  const { data } = await apiClient.get<unknown>('/api/investment', {
    params: { page, limit },
  });
  return parseListResponse(data, page, limit);
};

export const getAllInvestments = async (limit = 100): Promise<InvestmentRecord[]> => {
  const records = new Map<string, InvestmentRecord>();
  let page = 1;

  while (true) {
    const response = await getInvestments(page, limit);
    response.data.forEach((investment) => records.set(investment.id, investment));

    if (
      response.pagination?.hasNextPage === false ||
      (response.pagination?.totalPages !== undefined && page >= response.pagination.totalPages) ||
      (response.pagination?.totalItems !== undefined && records.size >= response.pagination.totalItems) ||
      response.data.length < limit
    ) {
      break;
    }
    page += 1;
  }

  return Array.from(records.values());
};

export const createInvestment = async (payload: InvestmentPayload): Promise<InvestmentResponse> => {
  const { data } = await apiClient.post<InvestmentResponse>('/api/investment', payload);
  return data;
};

export const updateInvestment = async (
  id: string,
  payload: InvestmentPayload,
): Promise<InvestmentResponse> => {
  const { data } = await apiClient.put<InvestmentResponse>(
    `/api/investment/${encodeURIComponent(id)}`,
    payload,
  );
  return data;
};

export const deleteInvestment = async (id: string): Promise<InvestmentDeleteResponse> => {
  const { data } = await apiClient.delete<InvestmentDeleteResponse>(
    `/api/investment/${encodeURIComponent(id)}`,
  );
  return data;
};
