import { notFound } from 'next/navigation'
import TravelApp from '@/components/TravelApp'
import { trips } from '@/content/site'

export const dynamicParams = false
export function generateStaticParams() { return trips.map((t) => ({ id: t.id })) }

export async function generateMetadata({ params }) {
  const { id } = await params
  const t = trips.find((x) => x.id === id)
  return t ? { title: `${t.name} · Travel`, description: `Photos from ${t.name}, ${t.year}.` } : {}
}

export default async function Trip({ params }) {
  const { id } = await params
  if (!trips.find((x) => x.id === id)) notFound()
  return <TravelApp trips={trips} initial={id} />
}
