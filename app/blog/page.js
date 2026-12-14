import { safeQuery } from '@/lib/db'
import { readingTime } from '@/lib/sanitize'
import { TOGETHER_NAMES } from '@/content/together'
import { BLOG_CATS } from '@/content/blogcats'
import PostHub from '@/components/PostHub'

export const revalidate = 60
export const metadata = { title: 'Blog', description: 'Notes on building with AI, crypto lessons and launch stories by Khanh.' }

const fmt = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default async function Blog() {
  const rows = await safeQuery((db) => db`SELECT slug, title, excerpt, cover, category, html, published_at FROM posts WHERE status = 'published' AND category <> 'Hackathon' AND NOT (category = ANY(${TOGETHER_NAMES})) AND NOT COALESCE(hidden, false) ORDER BY COALESCE(pinned, false) DESC, sort DESC, published_at DESC LIMIT 120`)
  const posts = rows.map((r) => ({ slug: r.slug, title: r.title, excerpt: r.excerpt, cover: r.cover, category: r.category, mins: readingTime(r.html), date: fmt(r.published_at) }))
  const known = new Set(BLOG_CATS.map(([n]) => n))
  const cats = [...BLOG_CATS, ...[...new Set(posts.map((p) => p.category).filter((c) => !known.has(c)))].map((c) => [c, 'fa-solid fa-tag', ''])]
  return (
    <div className="wrap">
      <div className="bl-top">
        <div><span className="chip">khanhuet.work/blog</span><h1 style={{ marginTop: 14 }}>Blog.</h1><p className="sub" style={{ margin: '10px 0 0' }}>Notes on building with AI, crypto lessons and launch stories.</p></div>
      </div>
      <PostHub posts={posts} cats={cats} base="/blog" empty={<div className="card" style={{ padding: 28 }}><h3 style={{ fontSize: 24 }}>First post coming soon.</h3><p style={{ color: 'var(--mute)', margin: '8px 0 0' }}>Subscribe to the builder log on the home page to get it by email.</p></div>} />
    </div>
  )
}
