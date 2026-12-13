import { readFileSync } from 'fs'

const shortLinks = JSON.parse(readFileSync(new URL('./content/shortlinks.json', import.meta.url), 'utf8'))

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Short links: khanhuet.work/x, /tg, /gh … (edit the list in content/shortlinks.json)
  async redirects() {
    return [
      ...shortLinks.map(([k, url]) => ({ source: '/' + k, destination: url, permanent: false })),
      { source: '/alpha', destination: '/alpha-radar', permanent: true },
      { source: '/blog/admin', destination: '/admin', permanent: false },
    ]
  },
  async headers() {
    return [{ source: '/(.*)', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'X-Frame-Options', value: 'SAMEORIGIN' }] }]
  },
}

export default nextConfig
