import { safeQuery } from '@/lib/db'
import { trips as staticTrips } from '@/content/site'
import { placeByKey } from '@/content/places'

const PALETTE = ['#1F6F78,#0E2E36', '#3E6B3A,#14240F', '#2C5D8F,#0F1F33', '#B5852B,#3A2810', '#5E4B8B,#1D1730', '#C2564A,#3A1612', '#2F7D6B,#0F2B25', '#8A4F7D,#2B1426']

// Travel albums: from the database (managed in /admin), or the built-in list if no database.
// Returns [{ id, name, year, region, lat, lng, place, cover, text, labelLeft, photos: [{ src, date, note }] }]
export async function getTrips({ photos = true, visibleOnly = true } = {}) {
  const rows = await safeQuery((db) => (visibleOnly
    ? db`SELECT * FROM trips WHERE NOT COALESCE(hidden, false) ORDER BY COALESCE(pinned, false) DESC, sort DESC, id DESC`
    : db`SELECT * FROM trips ORDER BY COALESCE(pinned, false) DESC, sort DESC, id DESC`), null)
  if (!rows) return staticTrips.map((t) => ({ ...t, ...(placeByKey[t.place] || {}), id: t.id, name: t.name, count: t.photos.length, photos: t.photos.map((p) => (typeof p === 'string' ? { src: p } : p)) }))
  let pics = []
  if (rows.length) {
    pics = await safeQuery((db) => (photos
      ? db`SELECT id, trip_id, url, orig, taken, note FROM trip_photos ORDER BY sort ASC, id ASC`
      : db`SELECT DISTINCT ON (trip_id) trip_id, url FROM trip_photos ORDER BY trip_id, sort ASC, id ASC`), [])
  }
  const counts = photos ? null : Object.fromEntries((await safeQuery((db) => db`SELECT trip_id, COUNT(*)::int AS n FROM trip_photos GROUP BY trip_id`, [])).map((r) => [r.trip_id, r.n]))
  return rows.map((r) => {
    const mine = pics.filter((p) => p.trip_id === r.id).map((p) => ({ id: p.id, src: p.url, orig: p.orig || '', date: p.taken ? new Date(p.taken).toISOString().slice(0, 10) : '', note: p.note || '' }))
    return {
      dbId: r.id, id: r.slug, name: r.name, place: r.place, lat: r.lat, lng: r.lng, year: r.year ? String(r.year) : '', region: r.region, text: r.text, cover: r.cover || PALETTE[r.id % PALETTE.length],
      labelLeft: ['sapa', 'hoian', 'phuquoc', 'hcm', 'hanoi', 'camau', 'hatien', 'chaudoc'].includes(r.place),
      photos: mine, count: counts ? counts[r.id] || 0 : mine.length, hidden: r.hidden, pinned: !!r.pinned,
    }
  })
}
