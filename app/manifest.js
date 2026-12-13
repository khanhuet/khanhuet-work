export default function manifest() {
  return {
    name: 'KHANHUET · Khanh, Web3 builder',
    short_name: 'KHANHUET',
    description: 'Projects, blog and contact of Khanh, a Web3 builder from Vietnam.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0A0C0F',
    theme_color: '#0A0C0F',
    shortcuts: [
      { name: 'Admin', short_name: 'Admin', url: '/admin', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      { name: 'Travel', url: '/travel', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
    ],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
