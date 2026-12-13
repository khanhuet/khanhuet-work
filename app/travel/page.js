import TravelApp from '@/components/TravelApp'
import { getTrips } from '@/lib/trips'

export const revalidate = 60
export const metadata = { title: 'Travel', description: 'Photo albums from my trips around Vietnam, on an interactive map.' }

export default async function Travel() {
  return <TravelApp trips={await getTrips()} />
}
