'use client'
import { useEffect, useMemo, useState } from 'react'

const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }
const fmtUsd = (v) => v == null ? '—' : v >= 1000 ? '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 }) : v >= 1 ? '$' + v.toFixed(2) : '$' + v.toPrecision(3)

function Fav({ url, name }) {
  const [bad, setBad] = useState(false)
  return (
    <span className="cx-fav">
      {bad ? <b>{name[0]}</b> : <img src={`https://icons.duckduckgo.com/ip3/${host(url)}.ico`} alt="" loading="lazy" width="20" height="20" onError={() => setBad(true)} />}
    </span>
  )
}

export default function CryptoBoard({ cats, market }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [lvl, setLvl] = useState('all')
  const [stars, setStars] = useState([])
  const [m, setM] = useState(market)

  useEffect(() => {
    try { setStars(JSON.parse(localStorage.getItem('kh-crypto-stars') || '[]')) } catch {}
    const t = setInterval(async () => { try { setM(await fetch('/api/market', { cache: 'no-store' }).then((r) => r.json())) } catch {} }, 60000)
    return () => clearInterval(t)
  }, [])
  const toggle = (u) => setStars((s) => { const n = s.includes(u) ? s.filter((x) => x !== u) : [...s, u]; try { localStorage.setItem('kh-crypto-stars', JSON.stringify(n)) } catch {} return n })

  const all = useMemo(() => cats.flatMap((c) => c.tools.map(([name, url, note, o = {}]) => ({ name, url, note, ...o, cat: c.id, catName: c.name, level: c.level }))), [cats])
  const term = q.trim().toLowerCase()
  const match = (t) => (!term || (t.name + ' ' + t.note + ' ' + host(t.url) + ' ' + t.catName).toLowerCase().includes(term)) && (cat === 'all' || t.cat === cat) && (lvl === 'all' || t.level === lvl)
  const starred = all.filter((t) => stars.includes(t.url))
  const picks = all.filter((t) => t.pick)

  const Card = ({ t }) => (
    <div className={'cx-t' + (t.mine ? ' mine' : '')}>
      <a href={t.url} target="_blank" rel="noopener">
        <Fav url={t.url} name={t.name} />
        <span className="cx-tx"><b>{t.name}{t.mine && <em>mine</em>}</b><small>{t.note}</small></span>
      </a>
      <button className={'cx-st' + (stars.includes(t.url) ? ' on' : '')} onClick={() => toggle(t.url)} aria-label={stars.includes(t.url) ? `Unstar ${t.name}` : `Star ${t.name}`} aria-pressed={stars.includes(t.url)}>
        <i className={(stars.includes(t.url) ? 'fa-solid' : 'fa-regular') + ' fa-star'} />
      </button>
    </div>
  )

  const fear = m?.fear
  const fcol = !fear ? 'var(--dim)' : fear.value < 25 ? '#FF5A5A' : fear.value < 45 ? '#FF9F43' : fear.value < 56 ? '#E8D44D' : fear.value < 76 ? '#9BE15D' : 'var(--lime)'

  return (
    <>
      <div className="cx-tick">
        {m?.prices?.map((p) => (
          <div key={p.id} className="cx-p"><span>{p.sym}</span><b>{fmtUsd(p.usd)}</b>{p.ch != null && <small className={p.ch >= 0 ? 'up' : 'dn'}>{p.ch >= 0 ? '▲' : '▼'} {Math.abs(p.ch).toFixed(1)}%</small>}</div>
        ))}
        <a className="cx-p cx-fg" href="https://alternative.me/crypto/fear-and-greed-index/" target="_blank" rel="noopener" style={{ '--fc': fcol }}>
          <span>Fear & Greed</span><b>{fear ? fear.value : '—'}</b><small>{fear ? fear.label : ''}</small>
          {fear && <i className="cx-bar"><i style={{ width: fear.value + '%' }} /></i>}
        </a>
      </div>
      <p className="note" style={{ marginTop: 8 }}>Prices from CoinGecko, refreshed every minute.</p>

      <div className="cx-bar2">
        <label className="cx-q"><i className="fa-solid fa-magnifying-glass" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools: charts, unlocks, revoke…" aria-label="Search tools" /></label>
        <div className="cx-lv" role="group" aria-label="Level">
          {[['all', 'All levels'], ['Beginner', '🌱 Beginner'], ['Intermediate', '⚡ Intermediate'], ['Pro', '🧠 Pro']].map(([k, l]) => <button key={k} className={lvl === k ? 'on' : ''} onClick={() => setLvl(k)}>{l}</button>)}
        </div>
        <div className="cx-cats" role="tablist">
          <button className={cat === 'all' ? 'on' : ''} onClick={() => setCat('all')}>All</button>
          {cats.map((c) => <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)}><i className={c.icon} /> {c.name}</button>)}
        </div>
      </div>

      {!term && cat === 'all' && lvl === 'all' && (
        <div className="cx-sec">
          <h3><i className="fa-solid fa-star" style={{ color: 'var(--lime)' }} /> {starred.length ? 'Your stars' : 'My daily stack'}</h3>
          <div className="cx-grid">{(starred.length ? starred : picks).map((t) => <Card key={t.url} t={t} />)}</div>
          {!starred.length && <p className="note">Tap ☆ on any tool to pin it here instead.</p>}
        </div>
      )}

      {cats.map((c) => {
        const list = all.filter((t) => t.cat === c.id && match(t))
        if (!list.length) return null
        return (
          <div key={c.id} className="cx-sec">
            <h3><i className={c.icon} /> {c.name} <span>{list.length}</span><em className={'lv ' + c.level}>{c.level}</em></h3>
            <div className="cx-grid">{list.map((t) => <Card key={t.url} t={t} />)}</div>
          </div>
        )
      })}
      {(term || lvl !== 'all') && !all.some(match) && <div className="card" style={{ padding: 24 }}>No tool matches “{q}”.</div>}
      <p className="note" style={{ marginTop: 30 }}>Links go to the official sites. Nothing here is financial advice. Always check a token before you buy it.</p>
    </>
  )
}
