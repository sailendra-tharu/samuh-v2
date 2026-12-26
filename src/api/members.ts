import { apiClient } from '@/lib/apiClient';

import type {
  Members,
  MemberDeleteResponse,
  MemberListResponse,
  MemberRecord,
  MemberResponse,
  MemberUpdate,
} from '@/schema/members';

export const createMember = async (
  memberData: Members
): Promise<MemberResponse> => {
  const { data } = await apiClient.post<MemberResponse>(
    '/api/members',
    memberData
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
  memberData: MemberUpdate
): Promise<MemberResponse> => {
  const { data } = await apiClient.put<MemberResponse>(
    `/api/members/${id}`,
    memberData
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