import { marketSnapshot } from '@/lib/live'
import { tickerCoins } from '@/content/crypto'

export const revalidate = 60

export async function GET() {
  return Response.json(await marketSnapshot(tickerCoins), { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' } })
}
