'use client'
import { useState } from 'react'

export default function TogetherList({ posts, cats }) {
  const [cat, setCat] = useState('All')
  const count = (c) => posts.filter((p) => p.category === c).length
  const list = cat === 'All' ? posts : posts.filter((p) => p.category === cat)
  const icon = Object.fromEntries(cats.map(([n, i]) => [n, i]))
  const [f, ...rest] = list
  return (
    <>
      <div className="tg-cats">
        <button className={cat === 'All' ? 'on' : ''} onClick={() => setCat('All')}><i className="fa-solid fa-layer-group" /> All <em>{posts.length}</em></button>
        {cats.map(([n, i, d]) => <button key={n} className={cat === n ? 'on' : ''} onClick={() => setCat(n)} title={d}><i className={i} /> {n} <em>{count(n)}</em></button>)}
      </div>
      {!posts.length && (
        <div className="tg-empty">
          <h3>The first entries are on the way.</h3>
          <p>Here is what this journal will cover:</p>
          <div className="tg-grid">{cats.map(([n, i, d]) => <div key={n} className="tg-topic"><i className={i} /><b>{n}</b><span>{d}</span></div>)}</div>
        </div>
      )}
      {posts.length > 0 && !list.length && <div className="card" style={{ padding: 24 }}>No {cat} posts yet.</div>}
      {f && (
        <a className="card feat-post rv in" href={`/together/${f.slug}`}>
          <div className="cover">{f.cover ? <img src={f.cover} alt="" /> : <span className="tg-ph"><i className={icon[f.category]} /></span>}</div>
          <div><div className="bmeta"><span className="btag"><i className={icon[f.category]} /> {f.category}</span><span>{f.date}</span><span>{f.mins} min read</span></div>
            <h3 style={{ fontSize: 'clamp(26px,3vw,36px)', margin: '12px 0' }}>{f.title}</h3><p style={{ color: 'var(--mute)', margin: 0 }}>{f.excerpt}</p></div>
        </a>
      )}
      {rest.length > 0 && (
        <div className="bgrid">
          {rest.map((b) => (
            <a key={b.slug} className="card bpost rv in" href={`/together/${b.slug}`}>
              <div className="cover">{b.cover ? <img src={b.cover} alt="" loading="lazy" /> : <span className="tg-ph"><i className={icon[b.category]} /></span>}</div>
              <div className="bmeta"><span className="btag"><i className={icon[b.category]} /> {b.category}</span><span>{b.date}</span><span>{b.mins} min</span></div>
              <h3>{b.title}</h3><p style={{ color: 'var(--mute)', margin: 0, fontSize: 15 }}>{b.excerpt}</p>
            </a>
          ))}
        </div>
      )}
    </>
  )
}
