import { notFound, redirect } from 'next/navigation'
import { safeQuery } from '@/lib/db'
import { cleanHtml, headings, withHeadingIds, readingTime } from '@/lib/sanitize'
import { site } from '@/content/site'
import { TOGETHER_NAMES } from '@/content/together'

export const revalidate = 60

async function getPost(slug) {
  const rows = await safeQuery((db) => db`SELECT * FROM posts WHERE slug = ${slug} AND status = 'published' AND NOT COALESCE(hidden, false) LIMIT 1`)
  return rows[0]
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const p = await getPost(slug)
  if (!p) return { title: 'Post not found' }
  return { title: p.title, description: p.excerpt, openGraph: { type: 'article', title: p.title, description: p.excerpt, images: p.cover ? [p.cover] : undefined } }
}

export default async function Post({ params }) {
  const { slug } = await params
  const p = await getPost(slug)
  if (!p) notFound()
  if (p.category === 'Hackathon') redirect(`/hackathon/${p.slug}`)
  if (TOGETHER_NAMES.includes(p.category)) redirect(`/together/${p.slug}`)
  const html = withHeadingIds(cleanHtml(p.html))
  const toc = headings(html)
  const date = new Date(p.published_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  return (
    <article className="art wrap">
      <a className="back" href="/blog"><i className="fa-solid fa-arrow-left" /> All posts</a>
      <div className="bmeta" style={{ marginTop: 26 }}><span className="btag">{p.category}</span><span>{date}</span><span>{readingTime(p.html)} min read</span></div>
      <h1>{p.title}</h1>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <img src={site.portraits[0]} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
        <div><b>{site.name}</b><br /><small style={{ color: 'var(--dim)' }}>{site.handle}</small></div>
      </div>
      {p.cover && <div className="cover"><img src={p.cover} alt="" /></div>}
      {toc.length > 1 && <nav className="toc" aria-label="In this post"><b style={{ font: '600 14px Inter', color: 'var(--mute)' }}>In this post</b>{toc.map((t, i) => <a key={i} href={`#section-${i + 1}`}>{i + 1}. {t}</a>)}</nav>}
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      <div className="card" style={{ padding: 22, marginTop: 40, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>Enjoyed this? Follow along on X.</span>
        <a className="btn pri" href={`https://x.com/intent/post?text=${encodeURIComponent(p.title)}&url=${encodeURIComponent(`${site.url}/blog/${p.slug}`)}`} target="_blank" rel="noopener"><i className="fa-brands fa-x-twitter" /> Share on X</a>
      </div>
    </article>
  )
}
