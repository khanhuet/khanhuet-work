import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getDb } from '@/lib/db'
import { xPostText } from '@/lib/live'

const noDb = () => NextResponse.json({ error: 'DATABASE_URL is not set' }, { status: 500 })
const isPostUrl = (u) => /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+/.test(u)

// Add an X post: paste its link, the text is read automatically from X (free oEmbed).
export async function POST(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  const url = String(b.url || '').trim().replace('twitter.com', 'x.com').split('?')[0]
  if (!isPostUrl(url)) return NextResponse.json({ error: 'Paste a post link like https://x.com/0xKevin42069/status/123…' }, { status: 400 })
  const auto = await xPostText(url)
  const text = String(b.text || auto?.text || '').slice(0, 1000)
  const posted = String(b.posted || auto?.date || '')
  try {
    const [row] = await db`INSERT INTO x_posts (url, text, image, posted) VALUES (${url}, ${text}, ${String(b.image || '')}, ${posted})
      ON CONFLICT (url) DO UPDATE SET text = EXCLUDED.text, image = CASE WHEN EXCLUDED.image <> '' THEN EXCLUDED.image ELSE x_posts.image END, posted = EXCLUDED.posted RETURNING *`
    revalidatePath('/')
    return NextResponse.json(row)
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}

// Edit text or picture
export async function PATCH(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  const [row] = await db`UPDATE x_posts SET text = ${String(b.text || '').slice(0, 1000)}, image = ${String(b.image || '')} WHERE id = ${b.id} RETURNING *`
  revalidatePath('/')
  return NextResponse.json(row)
}

export async function DELETE(req) {
  const db = await getDb(); if (!db) return noDb()
  const id = Number(new URL(req.url).searchParams.get('id'))
  await db`DELETE FROM x_posts WHERE id = ${id}`
  revalidatePath('/')
  return NextResponse.json({ ok: true })
}
