import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

// Newsletter sign-up: saves the email. Export the list from /admin → Subscribers.
export async function POST(req) {
  const { email } = await req.json().catch(() => ({}))
  const e = String(email || '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) || e.length > 200) return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
  const db = await getDb()
  if (!db) return NextResponse.json({ error: 'Not configured' }, { status: 500 })
  await db`INSERT INTO subscribers (email) VALUES (${e}) ON CONFLICT (email) DO NOTHING`
  return NextResponse.json({ ok: true })
}
