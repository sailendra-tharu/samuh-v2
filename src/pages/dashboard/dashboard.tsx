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
          <h2 className="text-2xl font-bold text-[#17283a]">Good morning, Admin</h2>
          <p className="mt-1 text-sm text-[#708478]">
            Here is what is happening with your samuh today.
          </p>
        </div>
        <button className="h-10 rounded-lg bg-[#168c43] px-4 text-sm font-bold text-white hover:bg-[#117638]">
          + Add member
        </button>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {stats.map(([label, value, detail]) => (
          <article
            key={label}
            className="rounded-xl border border-[#e1ebe5] bg-white p-5 shadow-[0_2px_5px_rgba(29,74,48,.04)]"
          >
            <p className="text-sm font-medium text-[#708478]">{label}</p>
            <strong className="mt-2 block text-2xl text-[#17283a]">{value}</strong>
            <span className="mt-2 block text-xs font-semibold text-[#168c43]">{detail}</span>
          </article>
        ))}
      </section>

      <section className="mt-6 rounded-xl border border-[#e1ebe5] bg-white p-5">
        <h3 className="font-bold text-[#263d30]">Recent activity</h3>
        <p className="mt-2 text-sm text-[#708478]">
          Your latest member, savings, and loan activity will appear here.
        </p>
      </section>
    </>
  )
}
