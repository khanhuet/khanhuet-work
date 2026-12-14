import { projects as BASE } from '@/content/site'
import { safeQuery } from '@/lib/db'

// Projects = the 4 built-in ones from content/site.js + changes and new projects saved in admin (table "projects").
// Fields an admin can change are merged over the built-in data.
export const EDITABLE = ['name', 'status', 'statusLabel', 'chain', 'url', 'bot', 'color', 'tagline', 'desc', 'chips', 'logoImg', 'screenshots', 'about', 'features', 'links', 'roadmap', 'contracts']
export const RESERVED = ['admin', 'api', 'blog', 'together', 'hackathon', 'travel', 'crypto', 'press', 'feed', 'sitemap', 'robots', 'manifest', 'icon', 'x', 'tg', 'gh', 'yt', 'in', 'ig', 'zalo', 'binance']

const blank = (slug) => ({
  slug, name: slug, color: '#C6FF3D', logo: '', status: 'soon', statusLabel: 'Building', chain: '', bot: '', url: '',
  tagline: '', desc: '', chips: [], features: [], links: [], chat: [], roadmap: [], screenshots: [], contracts: [], about: '',
})

export async function getProjects({ visibleOnly = true } = {}) {
  const rows = await safeQuery((db) => db`SELECT slug, data, custom, hidden, pinned, sort FROM projects`)
  const by = Object.fromEntries(rows.map((r) => [r.slug, r]))
  const list = BASE.map((p, i) => ({ ...p, custom: false, hidden: false, pinned: false, sort: i * 10 }))
  rows.filter((r) => r.custom && !BASE.some((b) => b.slug === r.slug)).forEach((r) => list.push({ ...blank(r.slug), custom: true, sort: 1000 }))
  const out = list.map((p) => {
    const r = by[p.slug]
    if (!r) return p
    const d = r.data || {}
    const m = { ...p }
    for (const k of EDITABLE) if (d[k] !== undefined && d[k] !== null) m[k] = d[k]
    m.hidden = !!r.hidden
    m.pinned = !!r.pinned
    if (r.sort !== null && r.sort !== undefined) m.sort = r.sort
    return m
  })
  out.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || a.sort - b.sort)
  return visibleOnly ? out.filter((p) => !p.hidden) : out
}

export async function getProject(slug) {
  return (await getProjects({ visibleOnly: false })).find((p) => p.slug === slug && !p.hidden) || null
}
