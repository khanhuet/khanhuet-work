import { neon } from '@neondatabase/serverless'
import { featuredXPosts } from '@/content/site'
import { hackathons } from '@/content/hackathons'
import { trips as staticTrips } from '@/content/site'
import { placeByKey } from '@/content/places'

let sql = null
let ready = null

// Returns a SQL client with all tables created, or null when DATABASE_URL is not set.
export async function getDb() {
  if (!process.env.DATABASE_URL) return null
  if (!sql) sql = neon(process.env.DATABASE_URL)
  if (!ready) {
    ready = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS posts (
        id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, excerpt TEXT DEFAULT '',
        cover TEXT DEFAULT '', category TEXT DEFAULT 'Building', tags TEXT DEFAULT '', html TEXT DEFAULT '',
        status TEXT DEFAULT 'draft', created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now(), published_at TIMESTAMPTZ)`
      await sql`ALTER TABLE posts ADD COLUMN IF NOT EXISTS event TEXT DEFAULT ''`
      await sql`ALTER TABLE posts ADD COLUMN IF NOT EXISTS result TEXT DEFAULT ''`
      await sql`CREATE TABLE IF NOT EXISTS x_posts (
        id SERIAL PRIMARY KEY, url TEXT UNIQUE NOT NULL, text TEXT DEFAULT '', image TEXT DEFAULT '', posted TEXT DEFAULT '', created_at TIMESTAMPTZ DEFAULT now())`
      await sql`CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY, kind TEXT, name TEXT, contact TEXT, body TEXT, created_at TIMESTAMPTZ DEFAULT now())`
      await sql`CREATE TABLE IF NOT EXISTS subscribers (email TEXT PRIMARY KEY, created_at TIMESTAMPTZ DEFAULT now())`
      await sql`CREATE TABLE IF NOT EXISTS projects (slug TEXT PRIMARY KEY, data JSONB DEFAULT '{}'::jsonb, custom BOOLEAN DEFAULT false, hidden BOOLEAN DEFAULT false, sort INT, updated_at TIMESTAMPTZ DEFAULT now())`
      await sql`ALTER TABLE posts ADD COLUMN IF NOT EXISTS pinned BOOLEAN DEFAULT false`
      await sql`ALTER TABLE x_posts ADD COLUMN IF NOT EXISTS pinned BOOLEAN DEFAULT false`
      await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS pinned BOOLEAN DEFAULT false`
      await sql`CREATE TABLE IF NOT EXISTS journey_photos (id SERIAL PRIMARY KEY, step TEXT NOT NULL, url TEXT NOT NULL, orig TEXT DEFAULT '', sort INT DEFAULT 0, created_at TIMESTAMPTZ DEFAULT now())`
      await sql`CREATE TABLE IF NOT EXISTS hero_photos (id SERIAL PRIMARY KEY, url TEXT NOT NULL, position INT DEFAULT 0, created_at TIMESTAMPTZ DEFAULT now())`
      // v2: hide + manual order for posts and X posts
      await sql`ALTER TABLE posts ADD COLUMN IF NOT EXISTS hidden BOOLEAN DEFAULT false`
      await sql`ALTER TABLE posts ADD COLUMN IF NOT EXISTS sort INT DEFAULT 0`
      await sql`ALTER TABLE x_posts ADD COLUMN IF NOT EXISTS hidden BOOLEAN DEFAULT false`
      await sql`ALTER TABLE x_posts ADD COLUMN IF NOT EXISTS sort INT DEFAULT 0`
      await sql`UPDATE posts SET sort = id WHERE sort = 0`
      await sql`CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT)`
      // Put the 4 built-in X posts into the database once, so they can be managed in /admin
      const seeded = await sql`SELECT 1 FROM meta WHERE key = 'seed_x_posts'`
      if (!seeded.length) {
        const list = [...featuredXPosts].reverse()
        for (const x of list) {
          await sql`INSERT INTO x_posts (url, text, image, posted) VALUES (${x.url}, ${x.text}, ${x.image || ''}, ${x.posted || ''}) ON CONFLICT (url) DO NOTHING`
        }
        // order everything by posting date (oldest = lowest sort)
        const rows = await sql`SELECT id, posted, created_at FROM x_posts`
        const when = (r) => Date.parse(r.posted) || new Date(r.created_at).getTime()
        rows.sort((a, b) => when(a) - when(b) || a.id - b.id)
        for (let i = 0; i < rows.length; i++) await sql`UPDATE x_posts SET sort = ${i + 1} WHERE id = ${rows[i].id}`
        await sql`INSERT INTO meta (key, value) VALUES ('seed_x_posts', '1') ON CONFLICT DO NOTHING`
      }
      await sql`UPDATE x_posts SET sort = id WHERE sort = 0`
      // Put the built-in hackathon entries into the database once (as Hackathon posts)
      const seededH = await sql`SELECT 1 FROM meta WHERE key = 'seed_hackathons'`
      if (!seededH.length) {
        for (const h of [...hackathons].reverse()) {
          const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
          const html = h.body.map((p) => `<p>${esc(p)}</p>`).join('') + (h.links?.length ? `<h2>Links</h2><ul>${h.links.map(([t, u]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ul>` : '')
          await sql`INSERT INTO posts (slug, title, excerpt, cover, category, tags, event, result, html, status, published_at, sort)
            VALUES (${h.slug}, ${h.project}, ${h.summary}, ${h.cover || ''}, 'Hackathon', '', ${h.event}, ${h.result}, ${html}, 'published', now(), (SELECT COALESCE(MAX(sort), 0) + 1 FROM posts))
            ON CONFLICT (slug) DO NOTHING`
        }
        await sql`INSERT INTO meta (key, value) VALUES ('seed_hackathons', '1') ON CONFLICT DO NOTHING`
      }
      // v3: travel albums managed in /admin
      await sql`CREATE TABLE IF NOT EXISTS trips (
        id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, place TEXT DEFAULT '', lat DOUBLE PRECISION, lng DOUBLE PRECISION,
        year INT, region TEXT DEFAULT '', text TEXT DEFAULT '', cover TEXT DEFAULT '', hidden BOOLEAN DEFAULT false, sort INT DEFAULT 0, created_at TIMESTAMPTZ DEFAULT now())`
      await sql`CREATE TABLE IF NOT EXISTS trip_photos (
        id SERIAL PRIMARY KEY, trip_id INT REFERENCES trips(id) ON DELETE CASCADE, url TEXT NOT NULL, taken DATE, note TEXT DEFAULT '', sort INT DEFAULT 0, w INT, h INT, created_at TIMESTAMPTZ DEFAULT now())`
      await sql`ALTER TABLE trip_photos ADD COLUMN IF NOT EXISTS orig TEXT DEFAULT ''`
      await sql`ALTER TABLE trips ADD COLUMN IF NOT EXISTS pinned BOOLEAN DEFAULT false`
      const seededT = await sql`SELECT 1 FROM meta WHERE key = 'seed_trips'`
      if (!seededT.length) {
        let i = staticTrips.length
        for (const t of staticTrips) {
          const p = placeByKey[t.place] || {}
          await sql`INSERT INTO trips (slug, name, place, lat, lng, year, region, cover, sort) VALUES (${t.id}, ${t.name}, ${t.place || ''}, ${p.lat ?? t.lat ?? null}, ${p.lng ?? t.lng ?? null}, ${Number(t.year) || null}, ${p.region || ''}, ${t.cover || ''}, ${i--}) ON CONFLICT (slug) DO NOTHING`
        }
        await sql`INSERT INTO meta (key, value) VALUES ('seed_trips', '1') ON CONFLICT DO NOTHING`
      }
      await sql`CREATE TABLE IF NOT EXISTS gm (
        id SERIAL PRIMARY KEY, address TEXT NOT NULL, message TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT now())`
    })().catch((e) => { ready = null; throw e })
  }
  await ready
  return sql
}

// Safe read helper for pages: never breaks the page if the database is missing or down.
export async function safeQuery(fn, fallback = []) {
  try {
    const db = await getDb()
    if (!db) return fallback
    return await fn(db)
  } catch (e) {
    console.error('DB error:', e.message)
    return fallback
  }
}
