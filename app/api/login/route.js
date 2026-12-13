import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'crypto'
import { COOKIE, createToken } from '@/lib/auth'

const tries = new Map() // simple brute-force guard per IP

export async function POST(req) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'local'
  const t = tries.get(ip) || { n: 0, at: Date.now() }
  if (Date.now() - t.at > 15 * 60e3) { t.n = 0; t.at = Date.now() }
  if (t.n >= 8) return NextResponse.json({ error: 'Too many tries. Wait 15 minutes.' }, { status: 429 })

  const { password } = await req.json().catch(() => ({}))
  const real = process.env.ADMIN_PASSWORD || ''
  const a = Buffer.from(String(password || '')), b = Buffer.from(real)
  const ok = real.length >= 8 && a.length === b.length && timingSafeEqual(a, b)
  if (!ok) {
    t.n++; tries.set(ip, t)
    return NextResponse.json({ error: real ? 'Wrong password' : 'ADMIN_PASSWORD is not set on the server' }, { status: 401 })
  }
  tries.delete(ip)
  const res = NextResponse.json({ ok: true })
  res.cookies.set(COOKIE, await createToken(), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 90 * 86400 })
  return res
}
