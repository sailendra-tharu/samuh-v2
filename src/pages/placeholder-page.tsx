type PlaceholderPageProps = {
  title: string
  description: string
}

export default function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <section className="rounded-xl border border-samuh-border bg-white p-6 shadow-[0_2px_5px_rgba(29,74,48,.04)]">
      <h2 className="text-xl font-bold text-samuh-dark-green">{title}</h2>
      <p className="mt-2 text-sm text-samuh-muted">{description}</p>
    </section>
  )
}
