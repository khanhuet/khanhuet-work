import { neon } from '@neondatabase/serverless'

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
      await sql`CREATE TABLE IF NOT EXISTS hero_photos (id SERIAL PRIMARY KEY, url TEXT NOT NULL, position INT DEFAULT 0, created_at TIMESTAMPTZ DEFAULT now())`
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
