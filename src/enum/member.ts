export const MemberStatus = {
  All: 'All',
  Active: 'Active',
  Inactive: 'Inactive',
} as const

export type MemberStatusValue = (typeof MemberStatus)[keyof typeof MemberStatus]
