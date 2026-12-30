import { apiClient, apiRoute } from '@/lib/apiClient';
import { SavingSchema, type SavingInput } from '@/schema/saving';
import type { Saving as SavingRecord } from '@/data/savings';

export type SavingPayload = SavingInput;

export type SavingResponse = {
  message?: string;
  data?: SavingRecord;
  saving?: SavingRecord;
};

export type SavingDeleteResponse = {
  message?: string;
};

export type PaginatedSavingResponse = {
  data: SavingRecord[];
  pagination?: {
    totalItems?: number;
    rowCount?: number;
    totalPages?: number;
    currentPage?: number;
    limit?: number;
    hasNextPage?: boolean;
    hasPrevPage?: boolean;
  };
};

// Transform API response into frontend format
const mapSaving = (record: Record<string, unknown>): SavingRecord => {
  const validated = SavingSchema.parse({
    ...record,
    id: Number(record.id) || undefined,
    member_id: Number(record.member_id ?? record.memberId),
    date: String(record.date ?? ''),
    new_member: Number(record.new_member ?? record.newMember) || 0,
    description: String(record.description ?? ''),
    fine: Number(record.fine) || 0,
    fine_paid: Number(record.fine_paid ?? record.finePaid) || 0,
    payment: Number(record.payment) || 0,
    interest: Number(record.interest) || 0,
  });

  return {
    ...record,
    id: String(validated.id ?? ''),
    memberId: validated.member_id,
    member: String(record.member_name ?? record.member ?? ''),
    group: String(record.group ?? ''),
    newMember: validated.new_member,
    date: validated.date ?? '',
    description: validated.description ?? '',
    fine: validated.fine,
    finePaid: validated.fine_paid,
    payment: validated.payment,
    interest: validated.interest,
  } as SavingRecord;
};

const extractReportRecords = (payload: unknown, keys: string[]): Record<string, unknown>[] => {
  if (Array.isArray(payload)) {
    return payload as Record<string, unknown>[];
  }

  if (typeof payload !== 'object' || payload === null) {
    throw new Error('The savings report response has an invalid format.');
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

  throw new Error('The savings report response did not contain report rows.');
};

export const getSavingsReport = async (): Promise<SavingRecord[]> => {
  const { data } = await apiClient.get<unknown>(apiRoute('/generate/saving-report'));
  return extractReportRecords(data, ['savings', 'savingReport']).map(mapSaving);
};

// Create saving
export const createSaving = async (
  savingData: SavingPayload
): Promise<SavingResponse> => {
  const payload = SavingSchema.parse(savingData);

  const { data } = await apiClient.post<SavingResponse>(
    '/api/saving',
    payload
  );

  return data;
};

// Get savings with pagination
export const getSavings = async (
  page = 1,
  limit = 10
): Promise<PaginatedSavingResponse> => {
  const { data } = await apiClient.get<unknown>(
    '/api/saving',
    { params: { page, limit } }
  );

  if (Array.isArray(data)) {
    return {
      data: data.map((record) => mapSaving(record as Record<string, unknown>)),
      pagination: { totalItems: data.length, rowCount: data.length, limit },
    };
  }

  if (typeof data === 'object' && data !== null && 'data' in data) {
    const response = data as {
      data: Record<string, unknown>[];
      pagination?: PaginatedSavingResponse['pagination'];
    };
    const records = Array.isArray(response.data) ? response.data : [];
    const mapped = records.map(mapSaving);

    return {
      data: mapped,
      pagination: {
        ...response.pagination,
        totalItems:
          response.pagination?.totalItems ??
          response.pagination?.rowCount ??
          mapped.length,
        rowCount:
          response.pagination?.rowCount ??
          response.pagination?.totalItems ??
          mapped.length,
      },
    };
  }

  return {
    data: [],
    pagination: { totalItems: 0, rowCount: 0, limit },
  };
};

// Update saving
export const updateSaving = async (
  id: string,
  savingData: SavingPayload
): Promise<SavingResponse> => {
  const payload = SavingSchema.parse(savingData);

  const { data } = await apiClient.put<SavingResponse>(
    `/api/saving/${encodeURIComponent(id)}`,
    payload
  );

  return data;
};

// Delete saving
export const deleteSaving = async (
  id: string
): Promise<SavingDeleteResponse> => {
  const { data } = await apiClient.delete<SavingDeleteResponse>(
    `/api/saving/${encodeURIComponent(id)}`
  );

  return data;
};
