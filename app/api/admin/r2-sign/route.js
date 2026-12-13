import { NextResponse } from 'next/server'
import { r2Ready, signPut, R2_PUBLIC } from '@/lib/r2'

const TYPES = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heif', 'image/avif': 'avif' }

// Returns upload links for one travel photo: { web, orig } each { put, url }. 501 when R2 keys are not set (admin falls back to Blob).
export async function POST(req) {
  if (!r2Ready()) return NextResponse.json({ error: 'R2 not configured' }, { status: 501 })
  const { origType } = await req.json().catch(() => ({}))
  const ext = TYPES[origType] || 'jpg'
  const id = `${new Date().toISOString().slice(0, 10)}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  const webKey = `travel/web/${id}.webp`, origKey = `travel/original/${id}.${ext}`
  return NextResponse.json({
    web: { put: await signPut(webKey, 'image/webp'), url: `${R2_PUBLIC}/${webKey}` },
    orig: { put: await signPut(origKey, origType || 'image/jpeg'), url: `${R2_PUBLIC}/${origKey}`, type: origType || 'image/jpeg' },
  })
}
