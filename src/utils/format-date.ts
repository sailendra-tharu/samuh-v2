export function formatDate(dateValue: unknown) {
  if (!dateValue) return ''

  const date = new Date(String(dateValue))

  if (isNaN(date.getTime())) return String(dateValue)

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}
