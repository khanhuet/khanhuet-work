import { safeQuery } from '@/lib/db'
import { hackathons } from '@/content/hackathons'

// Hackathon entries: written posts from /admin first, then the built-in list.
export async function allHackathons() {
  const rows = await safeQuery((db) => db`SELECT slug, title, excerpt, cover, event, result, html, published_at FROM posts WHERE status = 'published' AND category = 'Hackathon' AND NOT COALESCE(hidden, false) ORDER BY COALESCE(pinned, false) DESC, sort DESC, published_at DESC LIMIT 60`, null)
  if (!rows) return hackathons // no database or it is down: built-in list
  const posts = rows.map((r) => ({
    slug: r.slug, event: r.event || 'Hackathon', project: r.title, summary: r.excerpt, cover: r.cover, result: r.result || 'submitted',
    date: new Date(r.published_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }), html: r.html, post: true,
    logo: hackathons.find((h) => h.slug === r.slug)?.logo, staticDate: hackathons.find((h) => h.slug === r.slug)?.date,
  }))
  // With a database, the database decides, so admin can hide, delete and order entries
  return posts.map((p) => ({ ...p, date: p.staticDate || p.date }))
}
