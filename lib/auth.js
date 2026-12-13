import { SignJWT, jwtVerify } from 'jose'

export const COOKIE = 'kh_admin'

// Signing key: AUTH_SECRET if set, otherwise derived from ADMIN_PASSWORD.
// With neither set there is no key, so no admin session can exist.
async function key() {
  const secret = process.env.AUTH_SECRET || (process.env.ADMIN_PASSWORD ? 'kh-admin-v1:' + process.env.ADMIN_PASSWORD : '')
  if (!secret) return null
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret))
  return new Uint8Array(hash)
}

export async function createToken() {
  const k = await key()
  if (!k) throw new Error('ADMIN_PASSWORD is not set')
  return new SignJWT({ role: 'admin' }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('90d').sign(k)
}

export async function isValidToken(token) {
  if (!token) return false
  const k = await key()
  if (!k) return false
  try {
    const { payload } = await jwtVerify(token, k)
    return payload.role === 'admin'
  } catch {
    return false
  }
}
