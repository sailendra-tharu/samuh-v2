import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { DataTable } from '@/components/ui/data-table'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useMembers } from '@/hook/members'
import { useMemberColumns } from './use-columns'
import { MemberStatus, type MemberStatusValue } from '@/enum/member'
import { useDebounce } from '@/hook/use-debounce'

export default function Members() {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  
  const [statusFilter, setStatusFilter] = useState<MemberStatusValue>(MemberStatus.All)

  const columns = useMemberColumns()

  const { data: members = [], isLoading, isError, error, refetch } = useMembers(
    debouncedSearch,
    statusFilter,
  )

  return (
    <>
      <section className="rounded-xl border border-samuh-border bg-white p-4">
        {isLoading && (
          <Text size="sm" weight="regular" className="mb-3 text-samuh-muted" role="status">
            Loading members...
          </Text>
        )}
        {isError && (
          <div className="mb-3 flex items-center justify-between gap-3 rounded-lg bg-samuh-error/10 px-4 py-3">
            <Text size="sm" weight="regular" className="text-samuh-error">
              {error instanceof Error ? error.message : 'Could not load members.'}
            </Text>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        )}

        <div className="mb-4 grid gap-3 md:grid-cols-[minmax(240px,360px)_auto] md:items-center md:justify-between">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-samuh-icon-muted" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-11 rounded-lg border-samuh-border pl-10"
              placeholder="Search members..."
              aria-label="Search members"
            />
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:flex sm:justify-end md:gap-3">
            <Select
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value as MemberStatusValue)}
              options={[
                { label: MemberStatus.All, value: MemberStatus.All, dotClassName: 'bg-samuh-muted' },
                { label: MemberStatus.Active, value: MemberStatus.Active, dotClassName: 'bg-samuh-green' },
                { label: MemberStatus.Inactive, value: MemberStatus.Inactive, dotClassName: 'bg-samuh-error' },
              ]}
              ariaLabel="Member status"
              className="w-full sm:w-36"
            />

            <Button className="h-11 shrink-0 gap-2 whitespace-nowrap bg-samuh-green px-4 text-white hover:bg-samuh-green-dark">
              <Plus className="size-4" />
              Add Member
            </Button>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={members}
          emptyMessage="No members found."
          showPagination
          pageSize={5}
        />
      </section>
    </>
  )
}
