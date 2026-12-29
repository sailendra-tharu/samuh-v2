
import { apiClient } from '@/lib/apiClient';

import type {
  MemberDeleteResponse,
  MemberRecord,
  MemberResponse,
  MemberUpdate,
} from '@/schema/members';

export type PaginatedResponse<T> = {
  message?: string;
  data: T[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    limit: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
};

// Create member
export const createMember = async (
  memberData: FormData
): Promise<MemberResponse> => {
  const { data } = await apiClient.post<MemberResponse>(
    '/api/members',
    memberData
  );

  return data;
};

// Get members with pagination
export const getMembers = async (
  page = 1,
  limit = 10
): Promise<PaginatedResponse<MemberRecord>> => {
  const { data } = await apiClient.get<PaginatedResponse<MemberRecord>>(
    '/api/members',
    { params: { page, limit } }
  );

  return data;
};

// Update member
export const updateMember = async (
  id: number,
  memberData: MemberUpdate | FormData
): Promise<MemberResponse> => {
  const { data } = await apiClient.put<MemberResponse>(
    `/api/members/${id}`,
    memberData
  );

  return data;
};

// Delete member
export const deleteMember = async (
  id: number
): Promise<MemberDeleteResponse> => {
  const { data } = await apiClient.delete<MemberDeleteResponse>(
    `/api/members/${id}`
  );

  return data;
};
