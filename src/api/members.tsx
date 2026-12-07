import { supabase } from '@/lib/supabase'
import { MemberStatus } from '@/enum/member'
import type { Member, MemberFilters } from '@/schema/member'
import { formatDate } from '@/utils/format-date'

// Get member status
function getMemberStatus(row: Record<string, unknown>) {
  const status = typeof row.status === 'string' ? row.status.toLowerCase() : ''

  if (
    status === 'inactive' ||
    status === 'disabled' ||
    status === 'false' ||
    row.is_active === false ||
    row.active === false
  ) {
    return MemberStatus.Inactive
  }

  return MemberStatus.Active
}

// Fetch members from Supabase
export async function getMembersApi(
  filters: MemberFilters = {}
): Promise<Member[]> {

  let query = supabase.from('members').select('*')

  // Search members
  const search = filters.search?.trim()

  if (search) {
    query = query.or(
      `member_id.ilike.%${search}%,member_name.ilike.%${search}%,email.ilike.%${search}%,phone_number.ilike.%${search}%`
    )
  }

  // Filter members by status
  if (filters.status && filters.status !== MemberStatus.All) {
    query = query.eq('status', filters.status)
  }

  // Get members
  const { data, error } = await query

  if (error) throw error

  // Return member data using the Member schema field names
  return ((data ?? []) as Record<string, unknown>[]).map((member) => ({
    id: String(member.member_id ?? ''),
    name: String(member.member_name ?? ''),
    email: String(member.email ?? ''),
    phone: String(member.phone_number ?? ''),
    joinedDate: formatDate(member.joined_date),
    status: getMemberStatus(member),
  }))
}
