import { safeQuery } from '@/lib/db'
import { readingTime } from '@/lib/sanitize'
import { TOGETHER_NAMES } from '@/content/together'

export const revalidate = 60
export const metadata = { title: 'Blog', description: 'Notes on building with AI, crypto lessons and launch stories by Khanh.' }

const fmt = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

function Cover({ src }) {
  return <div className="cover">{src && <img src={src} alt="" loading="lazy" />}</div>
}

export default async function Blog() {
  const posts = await safeQuery((db) => db`SELECT slug, title, excerpt, cover, category, html, published_at FROM posts WHERE status = 'published' AND category <> 'Hackathon' AND NOT (category = ANY(${TOGETHER_NAMES})) AND NOT COALESCE(hidden, false) ORDER BY sort DESC, published_at DESC LIMIT 60`)
  const [f, ...rest] = posts
  return (
    <div className="wrap">
      <div className="bl-top">
        <div><span className="chip">khanhuet.work/blog</span><h1 style={{ marginTop: 14 }}>Blog.</h1><p className="sub" style={{ margin: '10px 0 0' }}>Notes on building with AI, crypto lessons and launch stories.</p></div>
      </div>
      {!f && <div className="card" style={{ padding: 28 }}><h3 style={{ fontSize: 24 }}>First post coming soon.</h3><p style={{ color: 'var(--mute)', margin: '8px 0 0' }}>Subscribe to the builder log on the home page to get it by email.</p></div>}
      {f && (
        <a className="card feat-post rv" href={`/blog/${f.slug}`}>
          <Cover src={f.cover} />
          <div><div className="bmeta"><span className="btag">{f.category}</span><span>{fmt(f.published_at)}</span><span>{readingTime(f.html)} min read</span></div>
            <h3 style={{ fontSize: 'clamp(26px,3vw,36px)', margin: '12px 0' }}>{f.title}</h3><p style={{ color: 'var(--mute)', margin: 0 }}>{f.excerpt}</p></div>
        </a>
      )}
      {rest.length > 0 && (
        <div className="bgrid">
          {rest.map((b) => (
            <a key={b.slug} className="card bpost rv" href={`/blog/${b.slug}`}>
              <Cover src={b.cover} />
              <div className="bmeta"><span className="btag">{b.category}</span><span>{fmt(b.published_at)}</span><span>{readingTime(b.html)} min</span></div>
              <h3>{b.title}</h3><p style={{ color: 'var(--mute)', margin: 0, fontSize: 15 }}>{b.excerpt}</p>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
