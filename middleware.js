import { NextResponse } from 'next/server'
import { COOKIE, isValidToken } from './lib/auth'

// Protects the admin pages and admin APIs.
export async function middleware(req) {
  const ok = await isValidToken(req.cookies.get(COOKIE)?.value)
  if (ok) return NextResponse.next()
  if (req.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 })
  }
  const url = req.nextUrl.clone()
  url.pathname = '/blog/login'
  return NextResponse.redirect(url)
}

export const config = { matcher: ['/admin/:path*', '/api/admin/:path*'] }
