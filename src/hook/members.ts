
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createMember,
  deleteMember,
  getAllMembers,
  getMembers,
  updateMember,
  type PaginatedResponse,
} from '@/api/members';

import { useToast } from '@/components/use-toast';

import type {
  MemberDeleteResponse,
  MemberRecord,
  MemberResponse,
  MemberUpdate,
} from '@/schema/members';

export const memberQueryKeys = {
  all: ['members'] as const,
  list: (page: number, limit: number) =>
    [...memberQueryKeys.all, page, limit] as const,
};

export const useGetMembers = (page = 1, limit = 10) =>
  useQuery<PaginatedResponse<MemberRecord>, Error>({
    queryKey: memberQueryKeys.list(page, limit),
    queryFn: () => getMembers(page, limit),
  });

export const useGetAllMembers = () =>
  useQuery({
    queryKey: [...memberQueryKeys.all, 'all-pages'],
    queryFn: () => getAllMembers(100),
  });

export const useCreateMember = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation<MemberResponse, Error, FormData>({
    mutationFn: createMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberQueryKeys.all });
      showToast('Member added successfully.');
    },
    onError: (error) => {
      showToast(error.message || 'Unable to add member.', 'error');
    },
  });
};

export const useUpdateMember = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation<
    MemberResponse,
    Error,
    { id: number; memberData: MemberUpdate | FormData }
  >({
    mutationFn: ({ id, memberData }) => updateMember(id, memberData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberQueryKeys.all });
      showToast('Member updated successfully.');
    },
    onError: (error) => {
      showToast(error.message || 'Unable to update member.', 'error');
    },
  });
};

export const useDeleteMember = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation<MemberDeleteResponse, Error, number>({
    mutationFn: deleteMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberQueryKeys.all });
      showToast('Member deleted successfully.');
    },
    onError: (error) => {
      showToast(error.message || 'Unable to delete member.', 'error');
    },
  });
};
