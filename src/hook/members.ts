import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createMember, deleteMember, getMembers, updateMember } from '@/api/members';

import type {
  MemberDeleteResponse,
  MemberRecord,
  MemberResponse,
  MemberUpdate,
  Members,
} from '@/schema/members';

export const memberQueryKeys = {
  all: ['members'] as const,
};

export const useCreateMember = () => {
  const queryClient = useQueryClient();

  return useMutation<MemberResponse, Error, Members>({
    mutationFn: createMember,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: memberQueryKeys.all,
      });
    },
  });
};

export const useUpdateMember = () => {
  const queryClient = useQueryClient();

  return useMutation<MemberResponse, Error, { id: number; memberData: MemberUpdate }>({
    mutationFn: ({ id, memberData }) => updateMember(id, memberData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberQueryKeys.all });
    },
  });
};

export const useDeleteMember = () => {
  const queryClient = useQueryClient();

  return useMutation<MemberDeleteResponse, Error, number>({
    mutationFn: deleteMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberQueryKeys.all });
    },
  });
};

export const useGetMembers = () => {
  return useQuery<MemberRecord[], Error>({
    queryKey: memberQueryKeys.all,
    queryFn: getMembers,
  });
};