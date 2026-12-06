import { Text } from '@/components/ui/text'

export default function Dashboard() {
  const stats = [
    ['Total Members', '1,248', '+8.2% this month'],
    ['Total Savings', 'Rs. 28,45,000', '+12.4% this month'],
    ['Active Loans', 'Rs. 14,80,000', '42 active loans'],
  ]

  return (
    <>
      <section className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Text as="h2" size="2xl" weight="bold" className="text-samuh-navy">
            Good morning, Admin
          </Text>
          <Text size="sm" weight="regular" className="mt-1 text-samuh-muted">
            Here is what is happening with your samuh today.
          </Text>
        </div>
        <button className="h-10 rounded-lg bg-samuh-green px-4 text-sm font-bold text-white hover:bg-samuh-green-dark">
          + Add member
        </button>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {stats.map(([label, value, detail]) => (
          <article
            key={label}
            className="rounded-xl border border-samuh-border bg-white p-5 shadow-[0_2px_5px_rgba(29,74,48,.04)]"
          >
            <Text size="sm" weight="medium" className="text-samuh-muted">
              {label}
            </Text>
            <Text
              as="strong"
              size="2xl"
              weight="bold"
              leading="tight"
              className="mt-2 block text-samuh-navy"
            >
              {value}
            </Text>
            <Text size="xs" weight="semibold" className="mt-2 block text-samuh-green">
              {detail}
            </Text>
          </article>
        ))}
      </section>

      <section className="mt-6 rounded-xl border border-samuh-border bg-white p-5">
        <Text as="h3" size="xl" weight="bold" className="text-samuh-dark-green">
          Recent activity
        </Text>
        <Text size="sm" weight="regular" className="mt-2 text-samuh-muted">
          Your latest member, savings, and loan activity will appear here.
        </Text>
      </section>
    </>
  )
}
