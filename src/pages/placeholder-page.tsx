import { Text } from '@/components/ui/text'

type PlaceholderPageProps = {
  title: string
  description: string
}

export default function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <section className="rounded-xl border border-samuh-border bg-white p-6 shadow-[0_2px_5px_rgba(29,74,48,.04)]">
      <Text as="h2" size="2xl" weight="bold" className="text-samuh-dark-green">{title}</Text>
      <Text size="sm" weight="regular" className="mt-2 text-samuh-muted">{description}</Text>
    </section>
  )
}
