import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getDb } from '@/lib/db'
import { isR2, r2Delete } from '@/lib/r2'

// Photos for the Journey steps on the home page (max 2 per step). step = the step's year text, e.g. "2016".
const noDb = () => NextResponse.json({ error: 'Database is not connected' }, { status: 503 })

export async function POST(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  const step = String(b.step || '').slice(0, 40)
  if (!step || !b.url) return NextResponse.json({ error: 'Missing photo' }, { status: 400 })
  const [{ n }] = await db`SELECT COUNT(*)::int AS n FROM journey_photos WHERE step = ${step}`
  if (n >= 2) return NextResponse.json({ error: 'Each step holds 2 photos. Delete one first.' }, { status: 400 })
  const [row] = await db`INSERT INTO journey_photos (step, url, orig, sort) VALUES (${step}, ${b.url}, ${isR2(b.orig) ? b.orig : ''}, ${n}) RETURNING id, step, url, sort`
  revalidatePath('/')
  return NextResponse.json(row)
}

// { id, front: true } puts that photo in front
export async function PATCH(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  const [p] = await db`SELECT step FROM journey_photos WHERE id = ${b.id}`
  if (p && b.front) { await db`UPDATE journey_photos SET sort = 1 WHERE step = ${p.step}`; await db`UPDATE journey_photos SET sort = 0 WHERE id = ${b.id}` }
  revalidatePath('/')
  return NextResponse.json({ ok: true })
}

export async function DELETE(req) {
  const db = await getDb(); if (!db) return noDb()
  const id = Number(new URL(req.url).searchParams.get('id'))
  const [p] = await db`DELETE FROM journey_photos WHERE id = ${id} RETURNING url, orig`
  if (p) { await r2Delete(p.url); await r2Delete(p.orig) }
  revalidatePath('/')
  return NextResponse.json({ ok: true })
}
