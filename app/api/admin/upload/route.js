import { NextResponse } from 'next/server'
import { put } from '@vercel/blob'

// Uploads an image (blog cover, image in a post, X post picture) to Vercel Blob.
export async function POST(req) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ error: 'Vercel Blob is not connected (BLOB_READ_WRITE_TOKEN missing)' }, { status: 500 })
  const form = await req.formData()
  const file = form.get('file')
  if (!file || typeof file === 'string') return NextResponse.json({ error: 'No file' }, { status: 400 })
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return NextResponse.json({ error: 'Only JPG, PNG, WebP or GIF' }, { status: 400 })
  if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error: 'Max 8 MB' }, { status: 400 })
  const ext = file.type.split('/')[1].replace('jpeg', 'jpg')
  const blob = await put(`uploads/${Date.now()}.${ext}`, file, { access: 'public', addRandomSuffix: true, contentType: file.type })
  return NextResponse.json({ url: blob.url })
}
