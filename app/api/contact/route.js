import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { site } from '@/content/site'

// "Work with me" form: saves to the database and emails Khanh (Resend, optional).
export async function POST(req) {
  const b = await req.json().catch(() => ({}))
  if (b.website) return NextResponse.json({ ok: true }) // bot trap
  const kind = String(b.kind || 'Other').slice(0, 40)
  const name = String(b.name || '').trim().slice(0, 80)
  const contact = String(b.contact || '').trim().slice(0, 120)
  const body = String(b.body || '').trim().slice(0, 2000)
  if (!name || !contact) return NextResponse.json({ error: 'Name and contact are required' }, { status: 400 })

  let saved = false
  try { const db = await getDb(); if (db) { await db`INSERT INTO messages (kind, name, contact, body) VALUES (${kind}, ${name}, ${contact}, ${body})`; saved = true } } catch (e) { console.error(e) }

  let mailed = false
  if (process.env.RESEND_API_KEY) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || 'KHANHUET <onboarding@resend.dev>',
        to: [process.env.MAIL_TO || site.email],
        subject: `[khanhuet.work] ${kind} from ${name}`,
        text: `Type: ${kind}\nName: ${name}\nContact: ${contact}\n\n${body}`,
      }),
    }).catch(() => null)
    mailed = !!r?.ok
  }
  if (!saved && !mailed) return NextResponse.json({ error: 'Not configured' }, { status: 500 })
  return NextResponse.json({ ok: true })
}
