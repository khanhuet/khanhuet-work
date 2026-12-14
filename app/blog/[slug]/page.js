import ArticleShell from '@/components/ArticleShell'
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
    <ArticleShell back={['/blog', 'All posts']} title={p.title}
      meta={<><span className="btag">{p.category}</span><span>{date}</span><span>{readingTime(p.html)} min read</span></>}
      cover={p.cover ? <div className="cover"><img src={p.cover} alt="" /></div> : null}
      toc={toc} shareNote="Enjoyed this? Follow along on X." shareText={p.title} shareUrl={`${site.url}/blog/${p.slug}`}>
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </ArticleShell>
  )
}
