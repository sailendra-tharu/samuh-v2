import { apiClient } from '@/lib/apiClient';

export type ProfitLossEntry = {
  id: string;
  date: string;
  description: string;
  amount: number;
};

export type ProfitLossPayload = {
  date: string;
  description: string;
  amount: number;
};

export type ProfitLossResponse = {
  message?: string;
  data?: unknown;
};

export type ProfitLossDeleteResponse = {
  message?: string;
};

export type ProfitLossListResponse = {
  data: ProfitLossEntry[];
  pagination?: {
    page?: number;
    limit?: number;
    totalItems?: number;
    totalPages?: number;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
  };
};

const mapEntry = (record: Record<string, unknown>): ProfitLossEntry => ({
  id: String(record.id ?? ''),
  date: String(record.date ?? '').slice(0, 10),
  description: String(record.description ?? ''),
  amount: Number(record.amount) || 0,
});

const getList = async (
  type: 'profit' | 'loss',
  page = 1,
  limit = 100,
): Promise<ProfitLossListResponse> => {
  const { data } = await apiClient.get<unknown>(`/api/${type}`, {
    params: { page, limit },
  });

  if (Array.isArray(data)) {
    return {
      data: data.map((record) => mapEntry(record as Record<string, unknown>)),
      pagination: { page, limit },
    };
  }

  if (typeof data === 'object' && data !== null && 'data' in data) {
    const response = data as {
      data: unknown;
      pagination?: ProfitLossListResponse['pagination'];
    };
    const rows = Array.isArray(response.data) ? response.data : [];

    return {
      data: rows.map((record) => mapEntry(record as Record<string, unknown>)),
      pagination: {
        ...response.pagination,
        page,
        limit,
        totalItems:
          response.pagination?.totalItems ??
          (Array.isArray(response.data) ? response.data.length : 0),
      },
    };
  }

  return { data: [], pagination: { page, limit, totalItems: 0 } };
};

const getAll = async (
  type: 'profit' | 'loss',
  limit = 100,
): Promise<ProfitLossEntry[]> => {
  const entries = new Map<string, ProfitLossEntry>();
  let page = 1;

  while (true) {
    const response = await getList(type, page, limit);
    response.data.forEach((entry) => entries.set(entry.id, entry));

    if (
      response.pagination?.hasNextPage === false ||
      (response.pagination?.totalPages !== undefined && page >= response.pagination.totalPages) ||
      (response.pagination?.totalItems !== undefined && entries.size >= response.pagination.totalItems) ||
      response.data.length < limit
    ) {
      break;
    }

    page += 1;
  }

  return Array.from(entries.values());
};

export const getProfits = () => getAll('profit');
export const getLosses = () => getAll('loss');

export const createProfit = async (
  payload: ProfitLossPayload,
): Promise<ProfitLossResponse> => {
  const { data } = await apiClient.post<ProfitLossResponse>('/api/profit', payload);
  return data;
};

export const updateProfit = async (
  id: string,
  payload: ProfitLossPayload,
): Promise<ProfitLossResponse> => {
  const { data } = await apiClient.put<ProfitLossResponse>(
    `/api/profit/${encodeURIComponent(id)}`,
    payload,
  );
  return data;
};

export const deleteProfit = async (id: string): Promise<ProfitLossDeleteResponse> => {
  const { data } = await apiClient.delete<ProfitLossDeleteResponse>(
    `/api/profit/${encodeURIComponent(id)}`,
  );
  return data;
};

export const createLoss = async (
  payload: ProfitLossPayload,
): Promise<ProfitLossResponse> => {
  const { data } = await apiClient.post<ProfitLossResponse>('/api/loss', payload);
  return data;
};

export const updateLoss = async (
  id: string,
  payload: ProfitLossPayload,
): Promise<ProfitLossResponse> => {
  const { data } = await apiClient.put<ProfitLossResponse>(
    `/api/loss/${encodeURIComponent(id)}`,
    payload,
  );
  return data;
};

export const deleteLoss = async (id: string): Promise<ProfitLossDeleteResponse> => {
  const { data } = await apiClient.delete<ProfitLossDeleteResponse>(
    `/api/loss/${encodeURIComponent(id)}`,
  );
  return data;
};
