import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getDb } from '@/lib/db'
import { r2Delete } from '@/lib/r2'
import { slugify } from '@/lib/sanitize'
import { placeByKey } from '@/content/places'

const noDb = () => NextResponse.json({ error: 'DATABASE_URL is not set' }, { status: 500 })
const refresh = () => { revalidatePath('/'); revalidatePath('/travel'); revalidatePath('/travel/[id]', 'page') }
const clean = (b) => {
  const p = placeByKey[b.place] || null
  return {
    name: String(b.name || p?.name || '').trim().slice(0, 80),
    place: p ? p.key : '',
    lat: p ? p.lat : Number(b.lat) || null,
    lng: p ? p.lng : Number(b.lng) || null,
    year: Number(b.year) || new Date().getFullYear(),
    region: String(b.region || p?.region || '').slice(0, 40),
    text: String(b.text || '').slice(0, 600),
  }
}

// Create an album
export async function POST(req) {
  const db = await getDb(); if (!db) return noDb()
  const v = clean(await req.json())
  if (!v.name) return NextResponse.json({ error: 'Pick a place or type a name' }, { status: 400 })
  if (v.lat == null) return NextResponse.json({ error: 'Pick a place from the list so it shows on the map' }, { status: 400 })
  let slug = slugify(v.name) || 'trip'
  const taken = await db`SELECT slug FROM trips WHERE slug LIKE ${slug + '%'}`
  if (taken.some((t) => t.slug === slug)) slug += '-' + (taken.length + 1)
  const [row] = await db`INSERT INTO trips (slug, name, place, lat, lng, year, region, text, sort)
    VALUES (${slug}, ${v.name}, ${v.place}, ${v.lat}, ${v.lng}, ${v.year}, ${v.region}, ${v.text}, (SELECT COALESCE(MAX(sort), 0) + 1 FROM trips)) RETURNING *`
  refresh()
  return NextResponse.json({ ...row, photos: [] })
}

// Edit, hide/show, or move up/down
export async function PATCH(req) {
  const db = await getDb(); if (!db) return noDb()
  const b = await req.json()
  if (typeof b.pinned === 'boolean') await db`UPDATE trips SET pinned = ${b.pinned} WHERE id = ${b.id}`
  else if (typeof b.hidden === 'boolean') await db`UPDATE trips SET hidden = ${b.hidden} WHERE id = ${b.id}`
  else if (b.move) {
    const [me] = await db`SELECT id, sort FROM trips WHERE id = ${b.id}`
    const [nb] = b.move === 'up'
      ? await db`SELECT id, sort FROM trips WHERE sort > ${me.sort} ORDER BY sort ASC LIMIT 1`
      : await db`SELECT id, sort FROM trips WHERE sort < ${me.sort} ORDER BY sort DESC LIMIT 1`
    if (nb) { await db`UPDATE trips SET sort = ${nb.sort} WHERE id = ${me.id}`; await db`UPDATE trips SET sort = ${me.sort} WHERE id = ${nb.id}` }
  } else {
    const v = clean(b)
    await db`UPDATE trips SET name = ${v.name}, place = ${v.place}, lat = ${v.lat}, lng = ${v.lng}, year = ${v.year}, region = ${v.region}, text = ${v.text} WHERE id = ${b.id}`
  }
  refresh()
  return NextResponse.json({ ok: true })
}

export async function DELETE(req) {
  const db = await getDb(); if (!db) return noDb()
  const id = Number(new URL(req.url).searchParams.get('id'))
  const files = await db`SELECT url, orig FROM trip_photos WHERE trip_id = ${id}`
  await db`DELETE FROM trips WHERE id = ${id}`
  await Promise.all(files.flatMap((f) => [r2Delete(f.url), r2Delete(f.orig)]))
  refresh()
  return NextResponse.json({ ok: true })
}
