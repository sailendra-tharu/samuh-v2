import { MemberStatus, type MemberStatusValue } from '@/enum/member'

export type Member = {
  id: string
  name: string
  email: string
  phone: string
  joinedDate: string
  status: typeof MemberStatus.Active | typeof MemberStatus.Inactive
}

export type MemberFilters = {
  search?: string
  status?: MemberStatusValue
}
