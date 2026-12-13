import TravelApp from '@/components/TravelApp'
import { trips } from '@/content/site'

export const metadata = { title: 'Travel', description: 'Photo albums from my trips around Vietnam, on an interactive map.' }

export default function Travel() {
  return <TravelApp trips={trips} />
}
