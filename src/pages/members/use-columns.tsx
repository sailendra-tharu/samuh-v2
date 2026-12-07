import { useMemo } from 'react'
import { Edit3, Eye, Trash2 } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { MemberStatus } from '@/enum/member'
import type { Member } from '@/schema/member'

function getInitials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function useMemberColumns() {
  return useMemo<ColumnDef<Member>[]>(() => [
    {
      accessorKey: 'id',
      header: 'Member ID',
      size: 210,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Text as="span" size="xs" weight="regular" className="grid size-9 place-items-center rounded-full bg-samuh-green-pale text-samuh-green">
            {getInitials(row.original.name)}
          </Text>
          <Text size="xs" weight="regular" leading="tight" className="text-samuh-navy">
            {row.original.id}
          </Text>
        </div>
      ),
    },
    {
      accessorKey: 'name',
      header: 'Member Name',
      size: 220,
      cell: ({ row }) => (
        <div>
          <Text size="xs" weight="regular" leading="tight" className="text-samuh-navy">
            {row.original.name}
          </Text>
        </div>
      ),
    },
    {
      accessorKey: 'email',
      header: 'Email',
      size: 220,
      cell: ({ row }) => (
        <Text size="xs" weight="regular" leading="tight" className="text-samuh-navy">
          {row.original.email}
        </Text>
      ),
    },
    {
      accessorKey: 'phone',
      header: 'Phone Number',
      size: 170,
      cell: ({ row }) => (
        <Text size="xs" weight="regular" leading="tight" className="text-samuh-navy">
          {row.original.phone}
        </Text>
      ),
    },
    {
      accessorKey: 'joinedDate',
      size: 190,
      header: 'Joined Date',
      cell: ({ row }) => (
        <Text size="xs" weight="regular" leading="tight" className="text-samuh-navy">
          {row.original.joinedDate}
        </Text>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      size: 130,
      cell: ({ row }) => {
        const isActive = row.original.status === MemberStatus.Active
        return (
          <Text
            as="span"
            size="xs"
            weight="regular"
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 ${isActive ? 'bg-samuh-green-pale text-samuh-green' : 'bg-samuh-error/10 text-samuh-error'}`}
          >
            <span className={`size-1.5 rounded-full ${isActive ? 'bg-samuh-green' : 'bg-samuh-error'}`} />
            {row.original.status}
          </Text>
        )
      },
    },
    {
      id: 'actions',
      size: 150,
      header: 'Actions',
      cell: () => (
        <div className="flex items-center justify-start gap-1.5">
          <Button variant="ghost" size="icon" className="size-9 text-samuh-green" aria-label="View member">
            <Eye className="size-[17px]" />
          </Button>
          <Button variant="ghost" size="icon" className="size-9 text-samuh-edit" aria-label="Edit member">
            <Edit3 className="size-[17px]" />
          </Button>
          <Button variant="ghost" size="icon" className="size-9 text-samuh-error" aria-label="Delete member">
            <Trash2 className="size-[17px]" />
          </Button>
        </div>
      ),
    },
  ], [])
}
