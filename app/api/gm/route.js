import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { verifyMessage, isAddress } from 'viem'
import { getDb } from '@/lib/db'

// GM wall: the visitor signs a free message with their wallet; we check the signature.
export async function POST(req) {
  const { address, message, ts, signature } = await req.json().catch(() => ({}))
  const msg = String(message || '').trim().slice(0, 100)
  if (!isAddress(address || '') || !msg || !signature) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  if (Math.abs(Date.now() - Number(ts)) > 10 * 60e3) return NextResponse.json({ error: 'Signature expired, try again' }, { status: 400 })
  const text = `GM to Khanh on khanhuet.work\nMessage: ${msg}\nTime: ${ts}`
  const ok = await verifyMessage({ address, message: text, signature }).catch(() => false)
  if (!ok) return NextResponse.json({ error: 'Signature check failed' }, { status: 400 })
  const db = await getDb()
  if (!db) return NextResponse.json({ error: 'Not configured' }, { status: 500 })
  const addr = address.toLowerCase()
  const recent = await db`SELECT 1 FROM gm WHERE address = ${addr} AND created_at > now() - interval '1 day' LIMIT 1`
  if (recent.length) return NextResponse.json({ error: 'One GM per wallet per day. See you tomorrow!' }, { status: 429 })
  const [gm] = await db`INSERT INTO gm (address, message) VALUES (${addr}, ${msg}) RETURNING id, address, message, created_at`
  revalidatePath('/')
  return NextResponse.json({ gm: { ...gm, created_at: String(gm.created_at) } })
}
