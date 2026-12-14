import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { del } from '@vercel/blob'
import { getDb } from '@/lib/db'
import { isR2, r2Delete } from '@/lib/r2'

const MAX = 200
const noDb = () => NextResponse.json({ error: 'DATABASE_URL is not set' }, { status: 500 })
const refresh = () => { revalidatePath('/'); revalidatePath('/travel'); revalidatePath('/travel/[id]', 'page') }
const day = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(String(d || '')) ? d : null)

// Add a photo to an album: { trip_id, url, orig (full-quality original), taken: 'YYYY-MM-DD', note, w, h }
export async function POST(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  if (!/^https:\/\//.test(b.url || '')) return NextResponse.json({ error: 'Invalid image' }, { status: 400 })
  const [{ n }] = await db`SELECT COUNT(*)::int AS n FROM trip_photos WHERE trip_id = ${b.trip_id}`
  if (n >= MAX) return NextResponse.json({ error: `An album holds up to ${MAX} photos` }, { status: 400 })
  const [row] = await db`INSERT INTO trip_photos (trip_id, url, orig, taken, note, w, h, sort) VALUES (${b.trip_id}, ${b.url}, ${isR2(b.orig) ? b.orig : ''}, ${day(b.taken)}, ${String(b.note || '').slice(0, 200)}, ${b.w || null}, ${b.h || null}, ${n}) RETURNING *`
  refresh()
  return NextResponse.json(row)
}

// Edit note/date, or make it the cover (moves it first)
export async function PATCH(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  if (b.move_to) {
    // Move a photo to another album (it goes to the end there)
    const to = Number(b.move_to)
    const [{ m }] = await db`SELECT COALESCE(MAX(sort), 0) AS m FROM trip_photos WHERE trip_id = ${to}`
    await db`UPDATE trip_photos SET trip_id = ${to}, sort = ${Number(m) + 1} WHERE id = ${b.id}`
  } else if (b.cover) {
    const [p] = await db`SELECT trip_id FROM trip_photos WHERE id = ${b.id}`
    if (p) { await db`UPDATE trip_photos SET sort = sort + 1 WHERE trip_id = ${p.trip_id}`; await db`UPDATE trip_photos SET sort = 0 WHERE id = ${b.id}` }
  } else {
    await db`UPDATE trip_photos SET note = ${String(b.note || '').slice(0, 200)}, taken = ${day(b.taken)} WHERE id = ${b.id}`
  }
  refresh()
  return NextResponse.json({ ok: true })
}

export async function DELETE(req) {
  const db = await getDb(); if (!db) return noDb()
  const id = Number(new URL(req.url).searchParams.get('id'))
  const [p] = await db`DELETE FROM trip_photos WHERE id = ${id} RETURNING url, orig`
  if (p?.url?.includes('blob.vercel-storage.com') && process.env.BLOB_READ_WRITE_TOKEN) { try { await del(p.url) } catch {} }
  if (p) { await r2Delete(p.url); await r2Delete(p.orig) }
  refresh()
  return NextResponse.json({ ok: true })
}
