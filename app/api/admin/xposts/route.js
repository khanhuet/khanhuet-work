import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getDb } from '@/lib/db'
import { xPostText, xPostFull } from '@/lib/live'

const noDb = () => NextResponse.json({ error: 'DATABASE_URL is not set' }, { status: 500 })
const isPostUrl = (u) => /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+/.test(u)

// Add an X post: paste its link, the text is read automatically from X (free oEmbed).
export async function POST(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  const url = String(b.url || '').trim().replace('twitter.com', 'x.com').split('?')[0]
  if (!isPostUrl(url)) return NextResponse.json({ error: 'Paste a post link like https://x.com/0xKevin42069/status/123…' }, { status: 400 })
  const auto = (await xPostFull(url)) || (await xPostText(url))
  const text = String(b.text || auto?.text || '').slice(0, 2000)
  const posted = String(b.posted || auto?.date || '')
  const image = String(b.image || auto?.image || '')
  try {
    const [row] = await db`INSERT INTO x_posts (url, text, image, posted, sort) VALUES (${url}, ${text}, ${image}, ${posted}, (SELECT COALESCE(MAX(sort), 0) + 1 FROM x_posts))
      ON CONFLICT (url) DO UPDATE SET text = EXCLUDED.text, image = CASE WHEN EXCLUDED.image <> '' THEN EXCLUDED.image ELSE x_posts.image END, posted = EXCLUDED.posted RETURNING *`
    revalidatePath('/')
    return NextResponse.json(row)
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}

// Edit text / picture, show or hide, or move up / down
export async function PATCH(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  let row
  if (Array.isArray(b.ids)) {
    const ids = b.ids.map(Number).filter(Boolean)
    if (typeof b.pinned === 'boolean') await db`UPDATE x_posts SET pinned = ${b.pinned} WHERE id = ANY(${ids})`
    if (typeof b.hidden === 'boolean') await db`UPDATE x_posts SET hidden = ${b.hidden} WHERE id = ANY(${ids})`
    revalidatePath('/')
    return NextResponse.json({ ok: true })
  }
  if (typeof b.pinned === 'boolean') {
    ;[row] = await db`UPDATE x_posts SET pinned = ${b.pinned} WHERE id = ${b.id} RETURNING *`
  } else if (b.move) {
    row = await moveRow(db, 'x', b.id, b.move)
  } else if (typeof b.hidden === 'boolean') {
    ;[row] = await db`UPDATE x_posts SET hidden = ${b.hidden} WHERE id = ${b.id} RETURNING *`
  } else {
    ;[row] = await db`UPDATE x_posts SET text = ${String(b.text || '').slice(0, 2000)}, image = ${String(b.image || '')} WHERE id = ${b.id} RETURNING *`
  }
  revalidatePath('/')
  return NextResponse.json(row || { ok: true })
}

// Swap the order with the neighbour above (up) or below (down). Higher sort shows first.
async function moveRow(db, _t, id, dir) {
  const [me] = await db`SELECT id, sort FROM x_posts WHERE id = ${id}`
  if (!me) return null
  const [nb] = dir === 'up'
    ? await db`SELECT id, sort FROM x_posts WHERE sort > ${me.sort} ORDER BY sort ASC LIMIT 1`
    : await db`SELECT id, sort FROM x_posts WHERE sort < ${me.sort} ORDER BY sort DESC LIMIT 1`
  if (!nb) return me
  await db`UPDATE x_posts SET sort = ${nb.sort} WHERE id = ${me.id}`
  await db`UPDATE x_posts SET sort = ${me.sort} WHERE id = ${nb.id}`
  return { ok: true }
}

export async function DELETE(req) {
  const db = await getDb(); if (!db) return noDb()
  const sp = new URL(req.url).searchParams
  const ids = (sp.get('ids') || sp.get('id') || '').split(',').map(Number).filter(Boolean)
  await db`DELETE FROM x_posts WHERE id = ANY(${ids})`
  revalidatePath('/')
  return NextResponse.json({ ok: true })
}
