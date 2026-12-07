import { useQuery } from '@tanstack/react-query'
import { getMembersApi } from '@/api/members'
import type { MemberStatusValue } from '@/enum/member'

export function useMembers(search = '', status: MemberStatusValue = 'All') {
  return useQuery({
    queryKey: ['members', search, status],
    queryFn: () => getMembersApi({ search, status }),
    staleTime: 30_000,
  })
}
