import { liveNumbers } from '@/lib/live'

export const revalidate = 60

export async function GET() {
  return Response.json(await liveNumbers(), { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' } })
}
