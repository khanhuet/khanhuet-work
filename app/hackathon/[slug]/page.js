import ArticleShell from '@/components/ArticleShell'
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
    <ArticleShell back={['/hackathon', 'All hackathons']} title={h.project} lede={h.summary}
      meta={<><ResultBadge result={h.result} /><span>{h.event}</span><span>{h.date}</span><span>{mins} min read</span></>}
      cover={h.cover ? <div className="cover"><img src={h.cover} alt="" /></div> : h.logo ? <div className="cover hk-art"><Logo name={h.logo} className="hk-logo" /></div> : null}
      toc={toc} shareNote="Follow the build on X." shareText={h.project + ' · ' + h.event} shareUrl={`${site.url}/hackathon/${h.slug}`}>
      {html ? <div className="prose" dangerouslySetInnerHTML={{ __html: html }} /> : <div className="prose">{(h.body || []).map((p, i) => <p key={i}>{p}</p>)}</div>}
      {h.links?.length > 0 && <div className="hk-links">{h.links.map(([t, u]) => <a key={u} className="btn" href={u} target={u.startsWith('http') ? '_blank' : undefined} rel="noopener">{t} <i className="fa-solid fa-arrow-up-right-from-square" /></a>)}</div>}
    </ArticleShell>
  )
}
