import { safeQuery } from '@/lib/db'
import { readingTime } from '@/lib/sanitize'
import { TOGETHER_CATS, TOGETHER_NAMES } from '@/content/together'
import PostHub from '@/components/PostHub'

export const revalidate = 60
export const metadata = { title: 'Together', description: 'My crypto journal: research, tools, airdrops, trading and lessons, written as I go.' }

export default async function Together() {
  const rows = await safeQuery((db) => db`SELECT slug, title, excerpt, cover, category, html, published_at FROM posts WHERE status = 'published' AND category = ANY(${TOGETHER_NAMES}) AND NOT COALESCE(hidden, false) ORDER BY COALESCE(pinned, false) DESC, sort DESC, published_at DESC LIMIT 120`)
  const posts = rows.map((r) => ({ slug: r.slug, title: r.title, excerpt: r.excerpt, cover: r.cover, category: r.category, mins: readingTime(r.html), date: new Date(r.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) }))
  return (
    <div className="wrap tg">
      <div className="bl-top">
        <div>
          <span className="chip">khanhuet.work/together</span>
          <h1 style={{ marginTop: 14 }}>Together.</h1>
          <p className="sub" style={{ margin: '10px 0 0', maxWidth: 620 }}>My crypto journal. Research, tools, airdrops and trades, written down as I go. Follow along and learn with me.</p>
        </div>
      </div>
      <PostHub posts={posts} cats={TOGETHER_CATS} base="/together" empty={
        <div className="tg-empty">
          <h3>The first entries are on the way.</h3>
          <p>Here is what this journal will cover:</p>
          <div className="tg-grid">{TOGETHER_CATS.map(([n, i, d]) => <div key={n} className="tg-topic"><i className={i} /><b>{n}</b><span>{d}</span></div>)}</div>
        </div>
      } />
    </div>
  )
}
