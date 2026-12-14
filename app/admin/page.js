import { safeQuery } from '@/lib/db'
import AdminDashboard from '@/components/admin/AdminDashboard'
import { getTrips } from '@/lib/trips'
import { getProjects } from '@/lib/projects'
import { site, journey } from '@/content/site'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Admin', robots: { index: false } }

export default async function Admin() {
  const [posts, xposts, messages, subs, photos, trips, jrows, projects] = await Promise.all([
    safeQuery((db) => db`SELECT id, slug, title, cover, status, category, event, result, hidden, pinned, sort, updated_at, published_at FROM posts ORDER BY COALESCE(pinned, false) DESC, sort DESC, id DESC`),
    safeQuery((db) => db`SELECT * FROM x_posts ORDER BY COALESCE(pinned, false) DESC, sort DESC, id DESC`),
    safeQuery((db) => db`SELECT * FROM messages ORDER BY id DESC LIMIT 200`),
    safeQuery((db) => db`SELECT * FROM subscribers ORDER BY created_at DESC`),
    safeQuery((db) => db`SELECT id, url, position FROM hero_photos ORDER BY position, id`),
    getTrips({ visibleOnly: false }),
    safeQuery((db) => db`SELECT id, step, url, sort FROM journey_photos ORDER BY sort, id`),
    getProjects({ visibleOnly: false }),
  ])
  const ser = (rows) => rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v instanceof Date ? v.toISOString() : v])))
  return (
    <div className="wrap ad-wrap">
      <AdminDashboard posts={ser(posts)} xposts={ser(xposts)} messages={ser(messages)} subs={ser(subs)} photos={ser(photos)} trips={trips} journey={journey.map(({ year, title, icon }) => ({ year, title, icon }))} journeyPhotos={ser(jrows)} projects={JSON.parse(JSON.stringify(projects))} defaultPhotos={site.portraits} dbReady={!!process.env.DATABASE_URL} blobReady={!!process.env.BLOB_READ_WRITE_TOKEN} />
    </div>
  )
}
