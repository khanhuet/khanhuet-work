import { notFound } from 'next/navigation'
import { safeQuery } from '@/lib/db'
import BlogEditor from '@/components/admin/BlogEditor'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Write', robots: { index: false } }

export default async function EditPost({ params }) {
  const { id } = await params
  let post = { id: null, title: '', excerpt: '', cover: '', category: 'Building', tags: '', slug: '', status: 'draft', html: '<h2>Introduction</h2><p>Start writing here.</p><h2>Main part</h2><p></p><h2>Appendix</h2><p>Links, sources and extra notes.</p>' }
  if (id !== 'new') {
    const rows = await safeQuery((db) => db`SELECT * FROM posts WHERE id = ${Number(id)} LIMIT 1`)
    if (!rows[0]) notFound()
    const r = rows[0]
    post = { id: r.id, title: r.title, excerpt: r.excerpt, cover: r.cover, category: r.category, tags: r.tags, slug: r.slug, status: r.status, html: r.html }
  }
  return <div className="wrap"><BlogEditor post={post} /></div>
}
