import { notFound } from 'next/navigation'
import { allHackathons } from '@/lib/hackathons'
import { cleanHtml, headings, withHeadingIds, readingTime } from '@/lib/sanitize'
import { ResultBadge } from '@/components/HackCard'
import Logo from '@/components/Logo'
import { site } from '@/content/site'

export const revalidate = 60

async function get(slug) {
  return (await allHackathons()).find((h) => h.slug === slug)
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const h = await get(slug)
  if (!h) return { title: 'Not found' }
  return { title: `${h.project} · ${h.event}`, description: h.summary, openGraph: { type: 'article', title: h.project, description: h.summary, images: h.cover ? [h.cover] : undefined } }
}

export default async function HackPost({ params }) {
  const { slug } = await params
  const h = await get(slug)
  if (!h) notFound()
  const html = h.html ? withHeadingIds(cleanHtml(h.html)) : ''
  const toc = html ? headings(html) : []
  const mins = html ? readingTime(h.html) : Math.max(1, Math.round((h.body || []).join(' ').split(/\s+/).length / 220))
  return (
    <article className="art wrap">
      <a className="back" href="/hackathon"><i className="fa-solid fa-arrow-left" /> All hackathons</a>
      <div className="bmeta" style={{ marginTop: 26 }}><ResultBadge result={h.result} /><span>{h.event}</span><span>{h.date}</span><span>{mins} min read</span></div>
      <h1>{h.project}</h1>
      {h.summary && <p className="lede">{h.summary}</p>}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <img src={site.portraits[0]} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
        <div><b>{site.displayName}</b><br /><small style={{ color: 'var(--dim)' }}>{site.handle}</small></div>
      </div>
      {h.cover ? <div className="cover"><img src={h.cover} alt="" /></div> : h.logo && <div className="cover hk-art"><Logo name={h.logo} className="hk-logo" /></div>}
      {toc.length > 1 && <nav className="toc" aria-label="In this post"><b style={{ font: '600 14px Inter', color: 'var(--mute)' }}>In this post</b>{toc.map((t, i) => <a key={i} href={`#section-${i + 1}`}>{i + 1}. {t}</a>)}</nav>}
      {html ? <div className="prose" dangerouslySetInnerHTML={{ __html: html }} /> : <div className="prose">{(h.body || []).map((p, i) => <p key={i}>{p}</p>)}</div>}
      {h.links?.length > 0 && <div className="hk-links">{h.links.map(([t, u]) => <a key={u} className="btn" href={u} target={u.startsWith('http') ? '_blank' : undefined} rel="noopener">{t} <i className="fa-solid fa-arrow-up-right-from-square" /></a>)}</div>}
      <div className="card" style={{ padding: 22, marginTop: 40, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>Follow the build on X.</span>
        <a className="btn pri" href={`https://x.com/intent/post?text=${encodeURIComponent(h.project + ' · ' + h.event)}&url=${encodeURIComponent(`${site.url}/hackathon/${h.slug}`)}`} target="_blank" rel="noopener"><i className="fa-brands fa-x-twitter" /> Share on X</a>
      </div>
    </article>
  )
}
