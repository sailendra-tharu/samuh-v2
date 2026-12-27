import { apiClient } from '@/lib/apiClient';
import { SavingSchema, type SavingInput } from '@/schema/saving';
import type { Saving as SavingRecord } from '@/data/savings';

export type SavingPayload = SavingInput;
export type SavingResponse = { message?: string; data?: SavingRecord; saving?: SavingRecord };
export type SavingDeleteResponse = { message?: string };

export const createSaving = async (
  savingData: SavingPayload
): Promise<SavingResponse> => {
  const payload = SavingSchema.parse(savingData);
  const { data } = await apiClient.post<SavingResponse>('/api/saving', payload);
  return data;
};

export const getSavings = async (): Promise<SavingRecord[]> => {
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
    const validated = SavingSchema.parse({
      ...saving,
      id: Number(saving.id) || undefined,
      member_id: Number(saving.member_id ?? saving.memberId),
      date: String(saving.date ?? ''),
      new_member: Number(saving.new_member ?? saving.newMember) || 0,
      description: saving.description == null ? '' : String(saving.description),
      fine: Number(saving.fine) || 0,
      fine_paid: Number(saving.fine_paid ?? saving.finePaid) || 0,
      payment: Number(saving.payment) || 0,
      interest: Number(saving.interest) || 0,
    });
    return {
      ...saving,
      id: String(validated.id ?? ''),
      memberId: validated.member_id,
      member: String(saving.member_name ?? saving.member ?? ''),
      group: String(saving.group ?? ''),
      newMember: validated.new_member,
      date: validated.date ?? '',
      description: validated.description ?? '',
      fine: validated.fine,
      finePaid: validated.fine_paid,
      payment: validated.payment,
      interest: validated.interest,
    } as SavingRecord;
  });
};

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

export const deleteSaving = async (
  id: string
): Promise<SavingDeleteResponse> => {
  const { data } = await apiClient.delete<SavingDeleteResponse>(
    `/api/saving/${encodeURIComponent(id)}`
  );
  return data;
};
