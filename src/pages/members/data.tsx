export type Member = {
  id: string
  name: string
  email: string
  phone: string
  joinedDate: string
  status: 'Active' | 'Inactive'
}

export const members: Member[] = [
  { id: 'MB-001', name: 'Aarav Sharma', email: 'aarav.sharma@example.com', phone: '9801000001', joinedDate: 'Jan 12, 2024', status: 'Active' },
  { id: 'MB-002', name: 'Sita Gurung', email: 'sita.gurung@example.com', phone: '9801000002', joinedDate: 'Feb 08, 2024', status: 'Active' },
  { id: 'MB-003', name: 'Ramesh Thapa', email: 'ramesh.thapa@example.com', phone: '9801000003', joinedDate: 'Mar 15, 2024', status: 'Active' },
  { id: 'MB-004', name: 'Kabita Rai', email: 'kabita.rai@example.com', phone: '9801000004', joinedDate: 'Apr 20, 2024', status: 'Inactive' },
  { id: 'MB-005', name: 'Bikash Lama', email: 'bikash.lama@example.com', phone: '9801000005', joinedDate: 'Jun 02, 2024', status: 'Active' },
]
