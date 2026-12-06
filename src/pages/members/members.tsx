import { useMemo, useState } from 'react'
import { ChevronDown, Plus, Search } from 'lucide-react'
import { DataTable } from '@/components/ui/data-table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { members } from './data'
import { useMemberColumns } from './use-columns'

export default function Members() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All')
  const columns = useMemberColumns()

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return members.filter((member) => {
      const matchesSearch =
        !query ||
        [member.id, member.name, member.email, member.phone].some((value) =>
          value.toLowerCase().includes(query),
        )
      const matchesStatus = statusFilter === 'All' || member.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [search, statusFilter])

  return (
    <>
      <section className="rounded-xl border border-samuh-border bg-white p-4">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full sm:max-w-[360px]">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-samuh-icon-muted" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-11 rounded-lg border-samuh-border pl-10"
              placeholder="Search members..."
              aria-label="Search members"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as 'All' | 'Active' | 'Inactive')
                }
                className="h-11 appearance-none rounded-lg border border-samuh-border bg-white py-0 pl-4 pr-10 text-sm font-medium text-samuh-navy outline-none"
                aria-label="Filter members"
              >
                <option value="All">All Members</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-samuh-muted" />
            </div>

            <Button className="h-11 gap-2 bg-samuh-green px-4 text-white hover:bg-samuh-green-dark">
              <Plus className="size-4" />
              Add Member
            </Button>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredMembers}
          emptyMessage="No members found."
          showPagination
          pageSize={5}
        />
      </section>
    </>
  )
}
