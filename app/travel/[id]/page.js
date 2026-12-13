import { notFound } from 'next/navigation'
import TravelApp from '@/components/TravelApp'
import { getTrips } from '@/lib/trips'

export const revalidate = 60

export async function generateMetadata({ params }) {
  const { id } = await params
  const t = (await getTrips({ photos: false })).find((x) => x.id === id)
  return t ? { title: `${t.name} · Travel`, description: `Photos from ${t.name}, ${t.year}.`, openGraph: t.photos[0] ? { images: [t.photos[0].src] } : undefined } : {}
}

export default async function Trip({ params }) {
  const { id } = await params
  const trips = await getTrips()
  if (!trips.find((x) => x.id === id)) notFound()
  return <TravelApp trips={trips} initial={id} />
}
