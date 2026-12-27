import { apiClient } from '@/lib/apiClient';
import type { Saving } from '@/data/savings';

export type SavingPayload = {
  member_id: number;
  date: string;
  new_member: number;
  description: string;
  fine: number;
  fine_paid: number;
  payment: number;
  interest: number;
};
export type SavingResponse = { message?: string; data?: Saving; saving?: Saving };
export type SavingDeleteResponse = { message?: string };

export const createSaving = async (
  savingData: SavingPayload
): Promise<SavingResponse> => {
  const { data } = await apiClient.post<SavingResponse>('/api/saving', savingData);
  return data;
};

export const getSavings = async (): Promise<Saving[]> => {
  const { data } = await apiClient.get<unknown>('/api/saving');
  const records = Array.isArray(data)
    ? data
    : typeof data === 'object' && data !== null && 'data' in data
      ? data.data
      : typeof data === 'object' && data !== null && 'savings' in data
        ? data.savings
        : [];

  if (!Array.isArray(records)) return [];

  return records.map((record) => {
    const saving = record as Record<string, unknown>;
    return {
      ...saving,
      id: String(saving.id ?? ''),
      memberId: Number(saving.member_id ?? saving.memberId) || undefined,
      member: String(saving.member_name ?? saving.member ?? ''),
      group: String(saving.group ?? ''),
      newMember: Number(saving.new_member ?? saving.newMember) || 0,
      date: String(saving.date ?? ''),
      description: String(saving.description ?? ''),
      fine: Number(saving.fine) || 0,
      finePaid: Number(saving.fine_paid ?? saving.finePaid) || 0,
      payment: Number(saving.payment) || 0,
      interest: Number(saving.interest) || 0,
    } as Saving;
  });
};

export const updateSaving = async (
  id: string,
  savingData: SavingPayload
): Promise<SavingResponse> => {
  const { data } = await apiClient.put<SavingResponse>(
    `/api/saving/${encodeURIComponent(id)}`,
    savingData
  );
  return data;
};

export const deleteSaving = async (
  id: string
): Promise<SavingDeleteResponse> => {
  const { data } = await apiClient.delete<SavingDeleteResponse>(
    `/api/saving/${encodeURIComponent(id)}`
  );
  return data;
};
