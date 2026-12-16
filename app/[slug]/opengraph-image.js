import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { projects } from '@/content/site'
import { getProjects } from '@/lib/projects'
import { logos } from '@/content/logos'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export function generateStaticParams() { return projects.map((p) => ({ slug: p.slug })) }

// Share image for khanhuet.work/<project> on X, Telegram, etc.
export default async function Image({ params }) {
  const { slug } = await params
  const all = await getProjects({ visibleOnly: false })
  const p = all.find((x) => x.slug === slug) || projects[0]
  let img = p.logoImg
  if (img && img.startsWith('/')) {
    try { img = 'data:image/png;base64,' + (await readFile(join(process.cwd(), 'public', img))).toString('base64') }
    catch { img = 'https://www.khanhuet.work' + img }
  }
  const logo = img || 'data:image/svg+xml;base64,' + Buffer.from(logos[p.logo] || logos.zerobots).toString('base64')
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: `radial-gradient(circle at 85% 10%, ${p.color}55, #000 60%)`, color: '#F2F4F7' }}>
        <div style={{ width: 140, height: 140, borderRadius: 32, background: '#000', border: '2px solid #232A33', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img src={logo} width={img ? 138 : 92} height={img ? 138 : 92} style={img ? { borderRadius: 30 } : undefined} alt="" />
        </div>
        <div style={{ fontSize: 96, fontWeight: 700, marginTop: 40, letterSpacing: -3 }}>{p.name}</div>
        <div style={{ fontSize: 40, color: '#C9D0D9', marginTop: 10 }}>{p.tagline}</div>
        <div style={{ fontSize: 28, color: p.color, marginTop: 40 }}>{`khanhuet.work/${p.slug} · by Khanh`}</div>
      </div>
    ),
    size
  )
}
