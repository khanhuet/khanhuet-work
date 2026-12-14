import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getDb } from '@/lib/db'
import { getProjects, EDITABLE, RESERVED } from '@/lib/projects'
import { projects as BASE } from '@/content/site'

const noDb = () => NextResponse.json({ error: 'Database is not connected' }, { status: 503 })
const refresh = (slug) => { revalidatePath('/'); revalidatePath('/press'); revalidatePath('/sitemap.xml'); if (slug) revalidatePath('/' + slug) }
const clean = (d = {}) => Object.fromEntries(Object.entries(d).filter(([k]) => EDITABLE.includes(k)))

// New project: { slug, name }
export async function POST(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  const slug = String(b.slug || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)
  if (!slug) return NextResponse.json({ error: 'Add a short link name (letters, numbers, -)' }, { status: 400 })
  if (RESERVED.includes(slug)) return NextResponse.json({ error: `"${slug}" is already used by another page` }, { status: 400 })
  const all = await getProjects({ visibleOnly: false })
  if (all.some((p) => p.slug === slug)) return NextResponse.json({ error: 'A project with this link already exists' }, { status: 400 })
  const sort = Math.max(0, ...all.map((p) => p.sort)) + 10
  await db`INSERT INTO projects (slug, data, custom, hidden, sort) VALUES (${slug}, ${JSON.stringify({ name: String(b.name || slug).slice(0, 60) })}::jsonb, true, true, ${sort})`
  refresh(slug)
  return NextResponse.json({ slug })
}

// { slug, data } saves fields · { slug, hidden } · { slug, move: -1|1 }
export async function PATCH(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  const all = await getProjects({ visibleOnly: false })
  const p = all.find((x) => x.slug === b.slug)
  if (!p) return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  const ensure = async () => { await db`INSERT INTO projects (slug, data, custom, sort) VALUES (${p.slug}, '{}'::jsonb, ${p.custom}, ${p.sort}) ON CONFLICT (slug) DO NOTHING` }
  await ensure()
  if (b.data) {
    const [row] = await db`SELECT data FROM projects WHERE slug = ${p.slug}`
    const data = { ...(row?.data || {}), ...clean(b.data) }
    await db`UPDATE projects SET data = ${JSON.stringify(data)}::jsonb, updated_at = now() WHERE slug = ${p.slug}`
  }
  if (typeof b.hidden === 'boolean') await db`UPDATE projects SET hidden = ${b.hidden} WHERE slug = ${p.slug}`
  if (typeof b.pinned === 'boolean') await db`UPDATE projects SET pinned = ${b.pinned} WHERE slug = ${p.slug}`
  if (b.move) {
    const i = all.indexOf(p), j = i + (b.move > 0 ? 1 : -1)
    if (j >= 0 && j < all.length) {
      const q = all[j]
      await db`INSERT INTO projects (slug, data, custom, sort) VALUES (${q.slug}, '{}'::jsonb, ${q.custom}, ${q.sort}) ON CONFLICT (slug) DO NOTHING`
      await db`UPDATE projects SET sort = ${q.sort} WHERE slug = ${p.slug}`
      await db`UPDATE projects SET sort = ${p.sort} WHERE slug = ${q.slug}`
    }
  }
  refresh(p.slug)
  return NextResponse.json({ ok: true })
}

// Deletes a new project, or resets a built-in one back to its original text
export async function DELETE(req) {
  const db = await getDb(); if (!db) return noDb()
  const slug = new URL(req.url).searchParams.get('slug')
  if (BASE.some((b) => b.slug === slug)) await db`UPDATE projects SET data = '{}'::jsonb WHERE slug = ${slug}`
  else await db`DELETE FROM projects WHERE slug = ${slug}`
  refresh(slug)
  return NextResponse.json({ ok: true })
}
