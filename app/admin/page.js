import { safeQuery } from '@/lib/db'
import AdminDashboard from '@/components/admin/AdminDashboard'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Admin', robots: { index: false } }

export default async function Admin() {
  const [posts, xposts, messages, subs] = await Promise.all([
    safeQuery((db) => db`SELECT id, slug, title, cover, status, updated_at FROM posts ORDER BY updated_at DESC`),
    safeQuery((db) => db`SELECT * FROM x_posts ORDER BY id DESC`),
    safeQuery((db) => db`SELECT * FROM messages ORDER BY id DESC LIMIT 200`),
    safeQuery((db) => db`SELECT * FROM subscribers ORDER BY created_at DESC`),
  ])
  const ser = (rows) => rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v instanceof Date ? v.toISOString() : v])))
  return (
    <div className="wrap">
      <AdminDashboard posts={ser(posts)} xposts={ser(xposts)} messages={ser(messages)} subs={ser(subs)} dbReady={!!process.env.DATABASE_URL} blobReady={!!process.env.BLOB_READ_WRITE_TOKEN} />
    </div>
  )
}
