import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getDb } from '@/lib/db'

const MAX = 5
const noDb = () => NextResponse.json({ error: 'DATABASE_URL is not set' }, { status: 500 })
const list = (db) => db`SELECT id, url, position FROM hero_photos ORDER BY position, id`

// Hero photos on the home page (max 5, they change every 5 seconds).
export async function POST(req) {
  const db = await getDb(); if (!db) return noDb()
  const { url } = await req.json().catch(() => ({}))
  if (!/^https:\/\//.test(url || '')) return NextResponse.json({ error: 'Invalid image' }, { status: 400 })
  const rows = await list(db)
  if (rows.length >= MAX) return NextResponse.json({ error: `Maximum ${MAX} photos. Delete one first.` }, { status: 400 })
  await db`INSERT INTO hero_photos (url, position) VALUES (${url}, ${rows.length})`
  revalidatePath('/')
  return NextResponse.json(await list(db))
}

// Save a new order: { order: [id, id, …] }
export async function PATCH(req) {
  const db = await getDb(); if (!db) return noDb()
  const { order } = await req.json().catch(() => ({}))
  if (!Array.isArray(order)) return NextResponse.json({ error: 'Invalid order' }, { status: 400 })
  for (let i = 0; i < order.length; i++) await db`UPDATE hero_photos SET position = ${i} WHERE id = ${Number(order[i])}`
  revalidatePath('/')
  return NextResponse.json(await list(db))
}

export async function DELETE(req) {
  const db = await getDb(); if (!db) return noDb()
  const id = Number(new URL(req.url).searchParams.get('id'))
  await db`DELETE FROM hero_photos WHERE id = ${id}`
  revalidatePath('/')
  return NextResponse.json(await list(db))
}
