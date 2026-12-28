import { apiClient } from '@/lib/apiClient';

import type {
  MemberDeleteResponse,
  MemberListResponse,
  MemberRecord,
  MemberResponse,
  MemberUpdate,
} from '@/schema/members';

export const createMember = async (
  memberData: FormData
): Promise<MemberResponse> => {
  const { data } = await apiClient.post<MemberResponse>(
    '/api/members',
    memberData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );

  return data;
};

export const getMembers = async (): Promise<MemberRecord[]> => {
  const { data } = await apiClient.get<MemberListResponse>(
    '/api/members'
  );

  return data.data;
};

export const updateMember = async (
  id: number,
  memberData: MemberUpdate | FormData
): Promise<MemberResponse> => {
  const { data } = await apiClient.put<MemberResponse>(
    `/api/members/${id}`,
    memberData,
    memberData instanceof FormData
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : undefined
  );

  return data;
};

export const deleteMember = async (
  id: number
): Promise<MemberDeleteResponse> => {
  const { data } = await apiClient.delete<MemberDeleteResponse>(
    `/api/members/${id}`
  );

  return data;
};