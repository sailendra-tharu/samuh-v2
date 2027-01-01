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
  const { data } = await apiClient.get<unknown>(
    '/api/members',
    { params: { page, limit } }
  );

  if (Array.isArray(data)) {
    return {
      data,
      pagination: { totalItems: data.length, limit },
    };
  }

  if (typeof data === 'object' && data !== null && 'data' in data) {
    const response = data as {
      data: MemberRecord[];
      pagination?: PaginatedResponse<MemberRecord>['pagination'];
    };

    const records = Array.isArray(response.data) ? response.data : [];
    return {
      data: records,
      pagination: {
        ...response.pagination,
        totalItems:
          response.pagination?.totalItems ??
          response.pagination?.rowCount ??
          records.length,
      },
    };
  }

  return { data: [], pagination: { totalItems: 0, limit } };
};

export const getAllMembers = async (limit = 100): Promise<MemberRecord[]> => {
  const allMembers: MemberRecord[] = [];
  let page = 1;

  while (true) {
    const response = await getMembers(page, limit);
    allMembers.push(...response.data);

    const pagination = response.pagination;
    if (
      pagination?.hasNextPage === false ||
      (pagination?.totalPages !== undefined && page >= pagination.totalPages) ||
      response.data.length < limit
    ) {
      break;
    }

    page += 1;
  }

  return allMembers;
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
