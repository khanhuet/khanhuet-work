'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import VnMap from '@/components/VnMap'

// Photos can be a link string or { src, date: 'YYYY-MM-DD', note }
const norm = (p) => (typeof p === 'string' ? { src: p } : p)
const fmt = (d) => (d ? new Date(d + (d.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
const MAX = 200

export default function TravelApp({ trips, initial = null }) {
  const [id, setId] = useState(initial)
  const [lb, setLb] = useState(-1)
  const trip = trips.find((t) => t.id === id) || null
  const photos = useMemo(() => (trip ? trip.photos.slice(0, MAX).map(norm) : []), [trip])
  const total = trips.reduce((a, t) => a + t.photos.length, 0)
  const years = [...new Set(trips.map((t) => t.year).filter(Boolean))].sort()

  const open = useCallback((t) => {
    setId(t ? t.id : null); setLb(-1)
    try { history.replaceState(null, '', t ? '/travel/' + t.id : '/travel') } catch {}
    document.querySelector('.tv-panel')?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])
  const step = (d) => {
    const i = trips.findIndex((t) => t.id === id)
    open(trips[(i + d + trips.length) % trips.length])
  }

  useEffect(() => {
    const k = (e) => {
      if (e.target.closest?.('input,textarea')) return
      if (lb >= 0) {
        if (e.key === 'Escape') setLb(-1)
        if (e.key === 'ArrowRight') setLb((i) => (i + 1) % photos.length)
        if (e.key === 'ArrowLeft') setLb((i) => (i - 1 + photos.length) % photos.length)
        return
      }
      if (e.key === 'Escape' && id) open(null)
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [lb, photos.length, id, open])

  return (
    <div className="tv">
      <div className="tv-map">
        <VnMap trips={trips} active={id} onPick={open} className="tv-mapc" />
      </div>

      <div className="tv-panel">
        {!trip ? (
          <>
            <div className="tv-hd">
              <span className="chip">khanhuet.work/travel</span>
              <h1>Places I&apos;ve been.</h1>
              <p>Almost every corner of Vietnam. Pick a place on the map or below and the map flies there.</p>
              <div className="tv-stats">
                <div><b>{trips.length}</b><span>places</span></div>
                <div><b>{total}</b><span>photos</span></div>
                <div><b>{years[0] || '—'}{years.length > 1 ? '–' + years[years.length - 1].slice(2) : ''}</b><span>years</span></div>
              </div>
            </div>
            {years.slice().reverse().map((y) => (
              <div key={y} className="tv-year">
                <div className="tv-yh"><b>{y}</b><span>{trips.filter((t) => t.year === y).length} places</span></div>
                <div className="tv-list">
                  {trips.filter((t) => t.year === y).map((t, i) => (
                    <button key={t.id} className="tv-card" onClick={() => open(t)} style={{ '--g': `linear-gradient(135deg,${t.cover || '#1A222C,#0A0D11'})`, '--d': i }}>
                      <span className="tv-cv">{t.photos[0] ? <img src={norm(t.photos[0]).src} alt="" loading="lazy" /> : <i className="fa-solid fa-mountain-sun" />}</span>
                      <span className="tv-tx"><b>{t.name}</b><small>{t.region ? t.region + ' · ' : ''}{t.photos.length ? `${t.photos.length} photos` : 'coming soon'}</small></span>
                      <i className="fa-solid fa-arrow-right tv-go" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </>
        ) : (
          <div className="tv-album" key={trip.id}>
            <div className="tv-nav">
              <button className="tv-back" onClick={() => open(null)}><i className="fa-solid fa-arrow-left" /> All places</button>
              <div className="tv-step">
                <button onClick={() => step(-1)} aria-label="Previous place"><i className="fa-solid fa-chevron-left" /></button>
                <button onClick={() => step(1)} aria-label="Next place"><i className="fa-solid fa-chevron-right" /></button>
              </div>
            </div>
            <div className="tv-hero" style={{ '--g': `linear-gradient(135deg,${trip.cover || '#1A222C,#0A0D11'})` }}>
              {photos[0] && <img src={photos[0].src} alt="" />}
              <div className="tv-hero-tx">
                <span className="tv-here"><i className="fa-solid fa-location-dot" /> You&apos;re here</span>
                <h1>{trip.name}</h1>
                <p>{trip.year}{trip.region ? ' · ' + trip.region : ''} · {photos.length ? `${photos.length} photos` : 'photos coming soon'}</p>
              </div>
            </div>
            {trip.text && <p className="tv-text">{trip.text}</p>}
            {photos.length ? (
              <div className="tv-grid">
                {photos.map((p, i) => (
                  <figure key={p.src + i} onClick={() => setLb(i)}>
                    <img src={p.src} alt={p.note || trip.name} loading="lazy" />
                    {(p.date || p.note) && <figcaption>{p.date && <b>{fmt(p.date)}</b>}{p.note && <span>{p.note}</span>}</figcaption>}
                  </figure>
                ))}
              </div>
            ) : (
              <div className="tv-soon">
                <i className="fa-solid fa-camera-retro" />
                <h3>Photos coming soon.</h3>
                <p>This album will hold up to {MAX} photos from {trip.name}, each with the day it was taken.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {lb >= 0 && photos[lb] && (
        <div className="tv-lb" onClick={() => setLb(-1)} role="dialog" aria-label="Photo viewer">
          <button className="tv-x" aria-label="Close"><i className="fa-solid fa-xmark" /></button>
          <button className="tv-dl" onClick={(e) => { e.stopPropagation(); savePhoto(photos[lb].orig || photos[lb].src, `khanhuet-${trip.id}-${lb + 1}`) }} aria-label="Download photo" title="Download"><i className="fa-solid fa-download" /><span>Download</span></button>
          <button className="tv-ar l" onClick={(e) => { e.stopPropagation(); setLb((lb - 1 + photos.length) % photos.length) }} aria-label="Previous"><i className="fa-solid fa-chevron-left" /></button>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={photos[lb].src} alt={photos[lb].note || trip.name} />
            <figcaption><b>{trip.name}</b>{photos[lb].date && <span> · {fmt(photos[lb].date)}</span>}{photos[lb].note && <span> · {photos[lb].note}</span>}<em>{lb + 1} / {photos.length}</em></figcaption>
          </figure>
          <button className="tv-ar r" onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % photos.length) }} aria-label="Next"><i className="fa-solid fa-chevron-right" /></button>
        </div>
      )}
    </div>
  )
}

// Save a photo to the visitor's device. Vercel Blob serves it as a download with ?download=1;
// other hosts go through fetch -> blob so the browser saves instead of opening it.
async function savePhoto(src, name) {
  const ext = (src.split('?')[0].match(/\.(webp|jpe?g|png|avif|heic|heif)$/i) || [, 'webp'])[1]
  const file = `${name}.${ext}`
  try {
    if (/\.blob\.vercel-storage\.com\//.test(src)) {
      const a = document.createElement('a')
      a.href = src + (src.includes('?') ? '&' : '?') + 'download=1'
      a.download = file
      document.body.appendChild(a); a.click(); a.remove()
      return
    }
    const r = await fetch(src, { mode: 'cors' })
    const url = URL.createObjectURL(await r.blob())
    const a = document.createElement('a'); a.href = url; a.download = file
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  } catch {
    window.open(src, '_blank', 'noopener')
  }
}
