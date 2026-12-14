import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getDb } from '@/lib/db'
import { slugify, cleanHtml } from '@/lib/sanitize'

const noDb = () => NextResponse.json({ error: 'DATABASE_URL is not set' }, { status: 500 })

// Create or update a post
export async function POST(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  const title = String(b.title || '').trim().slice(0, 200)
  if (!title) return NextResponse.json({ error: 'Title is required' }, { status: 400 })
  const slug = slugify(b.slug || title) || 'post-' + Date.now()
  const status = b.status === 'published' ? 'published' : 'draft'
  const html = cleanHtml(b.html)
  const vals = { excerpt: String(b.excerpt || '').slice(0, 300), cover: String(b.cover || ''), category: String(b.category || 'Building').slice(0, 40), tags: String(b.tags || '').slice(0, 200), event: String(b.event || '').slice(0, 120), result: String(b.result || '').slice(0, 30) }
  try {
    let row
    if (b.id) {
      ;[row] = await db`UPDATE posts SET slug=${slug}, title=${title}, excerpt=${vals.excerpt}, cover=${vals.cover}, category=${vals.category}, tags=${vals.tags}, event=${vals.event}, result=${vals.result}, html=${html}, status=${status},
        updated_at=now(), published_at = CASE WHEN ${status} = 'published' AND published_at IS NULL THEN now() ELSE published_at END WHERE id=${b.id} RETURNING id, slug, status`
    } else {
      ;[row] = await db`INSERT INTO posts (slug, title, excerpt, cover, category, tags, event, result, html, status, published_at, sort)
        VALUES (${slug}, ${title}, ${vals.excerpt}, ${vals.cover}, ${vals.category}, ${vals.tags}, ${vals.event}, ${vals.result}, ${html}, ${status}, ${status === 'published' ? new Date() : null}, (SELECT COALESCE(MAX(sort), 0) + 1 FROM posts)) RETURNING id, slug, status`
    }
    revalidatePath('/blog'); revalidatePath(`/blog/${row.slug}`); revalidatePath('/hackathon'); revalidatePath(`/hackathon/${row.slug}`); revalidatePath('/'); revalidatePath('/sitemap.xml')
    return NextResponse.json(row)
  } catch (e) {
    const dup = /duplicate key/.test(e.message)
    return NextResponse.json({ error: dup ? 'Another post already uses this URL. Change the URL field.' : e.message }, { status: 400 })
  }
}

// Show / hide or move a post up / down within its section (Blog or Hackathon)
export async function PATCH(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  // Many at once: { ids: [..], pinned | hidden | status: 'published' | 'draft' }
  if (Array.isArray(b.ids)) {
    const ids = b.ids.map(Number).filter(Boolean)
    if (typeof b.pinned === 'boolean') await db`UPDATE posts SET pinned = ${b.pinned} WHERE id = ANY(${ids})`
    if (typeof b.hidden === 'boolean') await db`UPDATE posts SET hidden = ${b.hidden} WHERE id = ANY(${ids})`
    if (b.status === 'published') await db`UPDATE posts SET status = 'published', published_at = COALESCE(published_at, now()) WHERE id = ANY(${ids})`
    if (b.status === 'draft') await db`UPDATE posts SET status = 'draft' WHERE id = ANY(${ids})`
    revalidatePath('/blog'); revalidatePath('/together'); revalidatePath('/hackathon'); revalidatePath('/'); revalidatePath('/sitemap.xml')
    return NextResponse.json({ ok: true })
  }
  if (typeof b.pinned === 'boolean') await db`UPDATE posts SET pinned = ${b.pinned} WHERE id = ${b.id}`
  if (typeof b.hidden === 'boolean') await db`UPDATE posts SET hidden = ${b.hidden} WHERE id = ${b.id}`
  if (b.move) {
    const [me] = await db`SELECT id, sort, category FROM posts WHERE id = ${b.id}`
    if (me) {
      const hk = me.category === 'Hackathon'
      const [nb] = b.move === 'up'
        ? await db`SELECT id, sort FROM posts WHERE sort > ${me.sort} AND (category = 'Hackathon') = ${hk} ORDER BY sort ASC LIMIT 1`
        : await db`SELECT id, sort FROM posts WHERE sort < ${me.sort} AND (category = 'Hackathon') = ${hk} ORDER BY sort DESC LIMIT 1`
      if (nb) { await db`UPDATE posts SET sort = ${nb.sort} WHERE id = ${me.id}`; await db`UPDATE posts SET sort = ${me.sort} WHERE id = ${nb.id}` }
    }
  }
  revalidatePath('/blog'); revalidatePath('/together'); revalidatePath('/hackathon'); revalidatePath('/')
  return NextResponse.json({ ok: true })
}

export async function DELETE(req) {
  const db = await getDb(); if (!db) return noDb()
  const sp = new URL(req.url).searchParams
  const ids = (sp.get('ids') || sp.get('id') || '').split(',').map(Number).filter(Boolean)
  await db`DELETE FROM posts WHERE id = ANY(${ids})`
  revalidatePath('/blog'); revalidatePath('/hackathon')
  return NextResponse.json({ ok: true })
}
