import { AwsClient } from 'aws4fetch'

// Cloudflare R2 (bucket khanhuet-photos). Only the two keys are secret; they live in Vercel env vars.
const ACCOUNT = process.env.R2_ACCOUNT_ID || 'c87e12ab20aa9cc9b58fc2e67aa8faf5'
const BUCKET = process.env.R2_BUCKET || 'khanhuet-photos'
export const R2_PUBLIC = (process.env.R2_PUBLIC_URL || 'https://pub-9d203cfeb5d045e29e82cc8b7f22b893.r2.dev').replace(/\/$/, '')
const ENDPOINT = `https://${ACCOUNT}.r2.cloudflarestorage.com/${BUCKET}`

export const r2Ready = () => Boolean(process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY)
const client = () => new AwsClient({ accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY, service: 's3', region: 'auto' })

// A short-lived link the admin browser uses to upload one file straight to R2.
export async function signPut(key, type) {
  const url = new URL(`${ENDPOINT}/${key}`)
  url.searchParams.set('X-Amz-Expires', '900')
  const req = await client().sign(new Request(url, { method: 'PUT', headers: { 'Content-Type': type } }), { aws: { signQuery: true } })
  return req.url
}

export const isR2 = (u) => typeof u === 'string' && u.startsWith(R2_PUBLIC + '/')

export async function r2Delete(publicUrl) {
  if (!isR2(publicUrl) || !r2Ready()) return
  const key = publicUrl.slice(R2_PUBLIC.length + 1)
  try { await client().fetch(`${ENDPOINT}/${key}`, { method: 'DELETE' }) } catch {}
}
