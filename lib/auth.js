import { SignJWT, jwtVerify } from 'jose'

export const COOKIE = 'kh_admin'

const key = () => new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-secret-change-me-dev-secret-change-me')

export async function createToken() {
  return new SignJWT({ role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('14d')
    .sign(key())
}

export async function isValidToken(token) {
  if (!token) return false
  try {
    const { payload } = await jwtVerify(token, key())
    return payload.role === 'admin'
  } catch {
    return false
  }
}
