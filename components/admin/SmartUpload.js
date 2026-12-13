'use client'
import { useEffect, useMemo, useState } from 'react'
import { PLACES } from '@/content/places'
import { photoInfo, uploadPhoto } from './upload'

// "Upload from phone": pick many photos, read date + GPS from each one,
// find the nearest place, group them into albums (existing or new), then upload.

const RAD = Math.PI / 180
const km = (a, b, c, d) => { const x = Math.sin(((c - a) * RAD) / 2) ** 2 + Math.cos(a * RAD) * Math.cos(c * RAD) * Math.sin(((d - b) * RAD) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)) }
export function nearestPlace(lat, lng) {
  let best = null
  for (const [key, name, region, plat, plng] of PLACES) { const dkm = km(lat, lng, plat, plng); if (!best || dkm < best.dkm) best = { key, name, region, dkm } }
  return best && best.dkm <= 120 ? best : null
}
const placeName = (k) => PLACES.find((p) => p[0] === k)?.[1] || k
const fmt = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

const json = async (url, method, body) => {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'Something went wrong')
  return j
}

export default function SmartUpload({ trips, onAlbum, onPhoto, onClose }) {
  const [items, setItems] = useState(null) // [{ file, url, taken, time, lat, lng, place }]
  const [reading, setReading] = useState(0)
  const [target, setTarget] = useState({}) // groupKey -> 'new' | dbId
  const [prog, setProg] = useState(null)
  const [locMsg, setLocMsg] = useState('')

  useEffect(() => () => items?.forEach((it) => URL.revokeObjectURL(it.url)), [items])

  const pick = async (files) => {
    const list = [...files].slice(0, 400)
    setItems(null); setReading(list.length)
    const out = []
    for (const file of list) {
      const info = await photoInfo(file)
      out.push({ file, url: URL.createObjectURL(file), ...info, place: info.lat != null ? nearestPlace(info.lat, info.lng)?.key || '' : '' })
      setReading(list.length - out.length)
    }
    // No GPS? Borrow the place of another photo taken the same day, or of an album that has that date.
    const dayPlace = {}
    out.forEach((it) => { if (it.place) dayPlace[it.taken] = dayPlace[it.taken] || it.place })
    const albumDay = {}
    trips.forEach((t) => t.place && t.photos?.forEach((p) => { if (p.date) albumDay[p.date] = albumDay[p.date] || t.place }))
    out.forEach((it) => { if (!it.place) it.place = dayPlace[it.taken] || albumDay[it.taken] || '' ; it.guess = !it.lat && !!it.place })
    out.sort((a, b) => (a.taken + a.time).localeCompare(b.taken + b.time))
    setItems(out); setReading(0); setTarget({})
  }

  const groups = useMemo(() => {
    if (!items) return []
    const g = {}
    items.forEach((it) => {
      const year = it.taken.slice(0, 4)
      const key = it.place ? `${it.place}|${year}` : `none|${year}`
      ;(g[key] = g[key] || { key, place: it.place, year, list: [] }).list.push(it)
    })
    return Object.values(g).map((x) => {
      const same = trips.find((t) => t.place === x.place && String(t.year) === x.year) || null
      return { ...x, match: same, from: x.list[0].taken, to: x.list[x.list.length - 1].taken, gps: x.list.filter((i) => i.lat != null).length }
    })
  }, [items, trips])

  const choice = (g) => target[g.key] ?? (g.match ? g.match.dbId : g.place ? 'new' : '')
  const setPlace = (g, place) => setItems((all) => all.map((it) => (g.list.includes(it) ? { ...it, place, guess: true } : it)))

  const hereNow = (g) => {
    if (!navigator.geolocation) return setLocMsg('This phone does not share its location with the browser.')
    setLocMsg('Finding where you are…')
    navigator.geolocation.getCurrentPosition(
      (p) => { const n = nearestPlace(p.coords.latitude, p.coords.longitude); if (n) { setPlace(g, n.key); setLocMsg('') } else setLocMsg('You are not near any place in the list. Pick one below.') },
      () => setLocMsg('Location was not allowed. Pick a place below.'),
      { enableHighAccuracy: false, timeout: 10000 },
    )
  }

  const total = groups.reduce((n, g) => n + (choice(g) ? g.list.length : 0), 0)

  const start = async () => {
    let done = 0, fail = 0
    setProg({ done, fail, total })
    for (const g of groups) {
      let dest = choice(g)
      if (!dest) continue
      let album = trips.find((t) => t.dbId === dest)
      if (dest === 'new') {
        try {
          const r = await json('/api/admin/trips', 'POST', { place: g.place, name: placeName(g.place), year: g.year })
          album = { dbId: r.id, id: r.slug, name: r.name, year: String(r.year), region: r.region, place: r.place, photos: [], hidden: false }
          onAlbum(album)
        } catch { fail += g.list.length; setProg({ done, fail, total }); continue }
      }
      const room = 200 - (album.photos?.length || 0)
      for (const [i, it] of g.list.entries()) {
        if (i >= room) { fail++; continue }
        try {
          const up = await uploadPhoto(it.file, it)
          const row = await json('/api/admin/trip-photos', 'POST', { trip_id: album.dbId, ...up })
          onPhoto(album.dbId, { id: row.id, src: row.url, orig: row.orig || '', date: up.taken, note: '' })
          done++
        } catch (e) { console.error(e); fail++ }
        setProg({ done, fail, total })
      }
    }
    setProg({ done, fail, total, end: true })
  }

  return (
    <div className="ad-card su">
      <div className="ad-card-hd"><b><i className="fa-solid fa-wand-magic-sparkles" /> Upload from phone</b><button className="ad-ib" onClick={onClose} aria-label="Close"><i className="fa-solid fa-xmark" /></button></div>

      {!items && !reading && <>
        <p className="note" style={{ marginTop: 8 }}>Pick photos from your gallery. Each photo’s date and location are read automatically and the photos go into the right album. New albums are made for new places.</p>
        <div className="su-tip"><i className="fa-brands fa-apple" /> <span>iPhone: in the photo picker, tap <b>Options</b> at the top and turn on <b>Location</b>. Otherwise iPhone removes the location.</span></div>
        <div className="su-tip"><i className="fa-brands fa-android" /> <span>Android: if the location is missing, choose <b>Browse</b> / <b>Files</b> instead of the gallery, or use “Where I am now”.</span></div>
        <label className="btn pri su-pick"><i className="fa-solid fa-images" /> Choose photos<input type="file" accept="image/*" multiple hidden onChange={(e) => { e.target.files.length && pick(e.target.files); e.target.value = '' }} /></label>
      </>}

      {reading > 0 && <div className="ad-prog"><i className="fa-solid fa-spinner fa-spin" /> Reading date and location… {reading} left</div>}

      {items && !prog && <>
        <p className="note" style={{ marginTop: 8 }}>{items.length} photos · {items.filter((i) => i.lat != null).length} with location. Check each group, then upload.</p>
        {locMsg && <p className="note">{locMsg}</p>}
        <div className="su-groups">
          {groups.map((g) => (
            <div key={g.key} className={'su-g' + (choice(g) ? '' : ' need')}>
              <div className="su-thumbs">{g.list.slice(0, 5).map((it, i) => <img key={i} src={it.url} alt="" />)}{g.list.length > 5 && <span>+{g.list.length - 5}</span>}</div>
              <div className="su-info">
                <b>{g.place ? placeName(g.place) : 'Location unknown'}</b>
                <small>{g.list.length} photo{g.list.length > 1 ? "s" : ""} · {fmt(g.from)}{g.to !== g.from ? ' – ' + fmt(g.to) : ''}{g.place && g.gps < g.list.length ? ` · ${g.gps ? g.list.length - g.gps + ' placed by date' : 'placed by date'}` : ''}</small>
                {!g.place && <div className="su-fix">
                  <button type="button" className="btn" onClick={() => hereNow(g)}><i className="fa-solid fa-location-crosshairs" /> Where I am now</button>
                  <select value="" onChange={(e) => e.target.value && setPlace(g, e.target.value)}><option value="">Pick a place…</option>{PLACES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
                </div>}
                <select className="su-dest" value={choice(g)} onChange={(e) => setTarget({ ...target, [g.key]: e.target.value === 'new' || e.target.value === '' ? e.target.value : Number(e.target.value) })}>
                  <option value="">Skip these photos</option>
                  {g.place && <option value="new">New album: {placeName(g.place)} {g.year}</option>}
                  {trips.map((t) => <option key={t.dbId} value={t.dbId}>Add to: {t.name} ({t.year})</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
        <div className="su-go"><button className="btn" onClick={() => setItems(null)}>Choose again</button><button className="btn pri" disabled={!total} onClick={start}><i className="fa-solid fa-cloud-arrow-up" /> Upload {total} photos</button></div>
      </>}

      {prog && <div className="su-prog">
        <div className="su-bar"><i style={{ width: `${Math.round(((prog.done + prog.fail) / Math.max(1, prog.total)) * 100)}%` }} /></div>
        <p>{prog.end ? <><i className="fa-solid fa-circle-check" style={{ color: 'var(--lime)' }} /> Done: {prog.done} uploaded{prog.fail ? `, ${prog.fail} failed` : ''}.</> : <>Uploading {prog.done + prog.fail + 1} / {prog.total}… keep this screen open.</>}</p>
        {prog.end && <div className="su-go"><button className="btn" onClick={() => { setItems(null); setProg(null) }}>Upload more</button><button className="btn pri" onClick={onClose}>Close</button></div>}
      </div>}
    </div>
  )
}
