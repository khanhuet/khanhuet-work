'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { PLACES } from '@/content/places'
import { photoInfo, uploadPhoto } from './upload'

// "Upload from phone": pick many photos, read date + GPS from each one,
// find the nearest place, group them into albums (existing or new), then upload.

const RAD = Math.PI / 180
const km = (a, b, c, d) => { const x = Math.sin(((c - a) * RAD) / 2) ** 2 + Math.cos(a * RAD) * Math.cos(c * RAD) * Math.sin(((d - b) * RAD) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)) }

// How far (km) from its centre each place still counts. Big provinces/cities reach far, small towns don't,
// so a hike at Ham Lon (Soc Son, Hanoi) lands in Hanoi and not in Tam Dao, which is a little closer.
const REACH = { hanoi: 55, halong: 35, catba: 18, ninhbinh: 30, sapa: 25, hagiang: 90, caobang: 70, mocchau: 30, mucangchai: 30, tamdao: 12, langson: 50, haiphong: 30, dienbien: 50, bacninh: 15, thanhhoa: 40, samson: 8, vinh: 30, phongnha: 40, dongHoi: 20, hue: 35, danang: 30, hoian: 12, quangngai: 40, lyson: 15, quynhon: 35, phuyen: 50, nhatrang: 30, camranh: 20, ninhthuan: 35, muine: 25, dalat: 35, buonmathuot: 50, pleiku: 50, kontum: 60, hcm: 45, vungtau: 25, condao: 30, tayninh: 40, cantho: 40, bentre: 40, chaudoc: 30, camau: 60, hatien: 25, phuquoc: 40, namdu: 20 }

// Best place for a GPS point: the one whose reach covers it most comfortably (distance / reach).
// Outside every reach -> null, plus the nearest place as a hint.
export function nearestPlace(lat, lng) {
  let best = null, near = null
  for (const [key, name, region, plat, plng] of PLACES) {
    const dkm = km(lat, lng, plat, plng), score = dkm / (REACH[key] || 25)
    if (!near || dkm < near.dkm) near = { key, name, dkm }
    if (score <= 1 && (!best || score < best.score)) best = { key, name, region, dkm, score }
  }
  return best || (near ? { key: '', hint: near } : null)
}
const placeName = (k) => PLACES.find((p) => p[0] === k)?.[1] || k
const fmt = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
const MAX = 300

const json = async (url, method, body) => {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'Something went wrong')
  return j
}

// Photos without GPS borrow the place of another photo from the same day, or of an album that has that date.
function assign(list, trips) {
  const dayPlace = {}
  list.forEach((it) => { if (it.gpsPlace) dayPlace[it.taken] = dayPlace[it.taken] || it.gpsPlace })
  const albumDay = {}
  trips.forEach((t) => t.place && t.photos?.forEach((p) => { if (p.date) albumDay[p.date] = albumDay[p.date] || t.place }))
  return list
    .map((it) => (it.manual ? it : { ...it, place: it.gpsPlace || (it.lat == null ? dayPlace[it.taken] || albumDay[it.taken] || '' : '') }))
    .sort((a, b) => (a.taken + a.time).localeCompare(b.taken + b.time))
}

export default function SmartUpload({ trips, onAlbum, onPhoto, onClose }) {
  const [items, setItems] = useState(null) // [{ id, file, url, taken, time, lat, lng, gpsPlace, hint, place, manual }]
  const [reading, setReading] = useState(0)
  const [target, setTarget] = useState({}) // groupKey -> 'new' | dbId | ''
  const [prog, setProg] = useState(null)
  const [locMsg, setLocMsg] = useState('')
  const urls = useRef([])

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  // Each pick ADDS to the batch, so photos can be chosen in several rounds.
  const pick = async (files) => {
    const have = new Set((items || []).map((i) => i.id))
    const list = [...files].filter((f) => !have.has(`${f.name}|${f.size}|${f.lastModified}`)).slice(0, MAX - (items?.length || 0))
    if (!list.length) return
    setReading(list.length)
    const out = []
    for (const file of list) {
      const info = await photoInfo(file)
      const np = info.lat != null ? nearestPlace(info.lat, info.lng) : null
      const url = URL.createObjectURL(file); urls.current.push(url)
      out.push({ id: `${file.name}|${file.size}|${file.lastModified}`, file, url, ...info, gpsPlace: np?.key || '', hint: np?.hint || null })
      setReading(list.length - out.length)
    }
    setItems((cur) => assign([...(cur || []), ...out], trips)); setReading(0)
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
      return { ...x, match: same, from: x.list[0].taken, to: x.list[x.list.length - 1].taken, gps: x.list.filter((i) => i.lat != null).length, hint: x.list.find((i) => i.hint)?.hint || null }
    })
  }, [items, trips])

  const choice = (g) => target[g.key] ?? (g.match ? g.match.dbId : g.place ? 'new' : '')
  const setPlace = (g, place) => { setItems((all) => all.map((it) => (g.list.includes(it) ? { ...it, place, manual: true } : it))); setTarget((t) => { const n = { ...t }; delete n[g.key]; return n }) }

  const hereNow = (g) => {
    if (!navigator.geolocation) return setLocMsg('This phone does not share its location with the browser.')
    setLocMsg('Finding where you are…')
    navigator.geolocation.getCurrentPosition(
      (p) => { const n = nearestPlace(p.coords.latitude, p.coords.longitude); if (n?.key) { setPlace(g, n.key); setLocMsg('') } else setLocMsg('You are not near any place in the list. Pick one below.') },
      () => setLocMsg('Location was not allowed. Pick a place below.'),
      { enableHighAccuracy: false, timeout: 10000 },
    )
  }

  const total = groups.reduce((n, g) => n + (choice(g) ? g.list.length : 0), 0)

  const start = async () => {
    let done = 0, fail = 0, lock = null
    try { lock = await navigator.wakeLock?.request('screen') } catch {}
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
      const list = g.list.slice(0, Math.max(0, room)); fail += g.list.length - list.length
      for (let i = 0; i < list.length; i += 3) {
        const ups = await Promise.all(list.slice(i, i + 3).map((it) => uploadPhoto(it.file, it).catch((e) => { console.error(e); return null })))
        for (const up of ups) {
          if (!up) { fail++; continue }
          try {
            const row = await json('/api/admin/trip-photos', 'POST', { trip_id: album.dbId, ...up })
            onPhoto(album.dbId, { id: row.id, src: row.url, orig: row.orig || '', date: up.taken, note: '' })
            done++
          } catch (e) { console.error(e); fail++ }
        }
        setProg({ done, fail, total })
      }
    }
    setProg({ done, fail, total, end: true })
    try { await lock?.release() } catch {}
  }

  return (
    <div className="ad-card su">
      <div className="ad-card-hd"><b><i className="fa-solid fa-wand-magic-sparkles" /> Upload from phone</b><button className="ad-ib" onClick={onClose} aria-label="Close"><i className="fa-solid fa-xmark" /></button></div>

      {!items && !reading && <>
        <p className="note" style={{ marginTop: 8 }}>Pick photos from your phone. Each photo’s date and location are read automatically and the photos go into the right album. New albums are made for new places.</p>
        <div className="su-tip"><i className="fa-brands fa-apple" /> <span>iPhone: in the photo picker, tap <b>Options</b> at the top and turn on <b>Location</b>. Otherwise iPhone removes the location.</span></div>
        <div className="su-tip"><i className="fa-brands fa-android" /> <span>Android: use <b>From Files</b> (open the DCIM / Camera folder, long-press one photo, then tap the others). The gallery picker on Android often lets you take only one photo and removes the location.</span></div>
        <Pickers pick={pick} first />
        <p className="note">Up to {MAX} photos at a time. You can also add photos in several rounds.</p>
      </>}

      {reading > 0 && <div className="ad-prog"><i className="fa-solid fa-spinner fa-spin" /> Reading date and location… {reading} left</div>}

      {items && !prog && <>
        <p className="note" style={{ marginTop: 8 }}>{items.length} photos · {items.filter((i) => i.lat != null).length} with location. Check each group, then upload.</p>
        {items.length < MAX && <Pickers pick={pick} />}
        {locMsg && <p className="note">{locMsg}</p>}
        <div className="su-groups">
          {groups.map((g) => (
            <div key={g.key} className={'su-g' + (choice(g) ? '' : ' need')}>
              <div className="su-thumbs">{g.list.slice(0, 5).map((it, i) => <img key={i} src={it.url} alt="" />)}{g.list.length > 5 && <span>+{g.list.length - 5}</span>}</div>
              <div className="su-info">
                <b>{g.place ? placeName(g.place) : 'Location unknown'}</b>
                {!g.place && g.hint && <small>Not inside any place in the list. Nearest: {g.hint.name} ({Math.round(g.hint.dkm)} km)</small>}
                <small>{g.list.length} photo{g.list.length > 1 ? "s" : ""} · {fmt(g.from)}{g.to !== g.from ? ' – ' + fmt(g.to) : ''}{g.place && g.gps < g.list.length ? ` · ${g.gps ? g.list.length - g.gps + ' placed by date' : 'placed by date'}` : ''}</small>
                {!g.place && <div className="su-fix">
                  <button type="button" className="btn" onClick={() => hereNow(g)}><i className="fa-solid fa-location-crosshairs" /> Where I am now</button>
                  <select value="" onChange={(e) => e.target.value && setPlace(g, e.target.value)}><option value="">Pick a place…</option>{PLACES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
                </div>}
                {g.place && <label className="su-chg"><i className="fa-solid fa-location-dot" /><span>Wrong place?</span><select value={g.place} onChange={(e) => setPlace(g, e.target.value)}>{PLACES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>}
                <select className="su-dest" value={choice(g)} onChange={(e) => setTarget({ ...target, [g.key]: e.target.value === 'new' || e.target.value === '' ? e.target.value : Number(e.target.value) })}>
                  <option value="">Skip these photos</option>
                  {g.place && <option value="new">New album: {placeName(g.place)} {g.year}</option>}
                  {trips.map((t) => <option key={t.dbId} value={t.dbId}>Add to: {t.name} ({t.year})</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
        <div className="su-go"><button className="btn" onClick={() => { setItems(null); setTarget({}) }}>Start over</button><button className="btn pri" disabled={!total} onClick={start}><i className="fa-solid fa-cloud-arrow-up" /> Upload {total} photos</button></div>
      </>}

      {prog && <div className="su-prog">
        <div className="su-bar"><i style={{ width: `${Math.round(((prog.done + prog.fail) / Math.max(1, prog.total)) * 100)}%` }} /></div>
        <p>{prog.end ? <><i className="fa-solid fa-circle-check" style={{ color: 'var(--lime)' }} /> Done: {prog.done} uploaded{prog.fail ? `, ${prog.fail} failed` : ''}.</> : <>Uploading {prog.done + prog.fail + 1} / {prog.total}… keep this screen open.</>}</p>
        {prog.end && <div className="su-go"><button className="btn" onClick={() => { setItems(null); setProg(null) }}>Upload more</button><button className="btn pri" onClick={onClose}>Close</button></div>}
      </div>}
    </div>
  )
}

// Two ways in: the gallery (photo picker) and the Files app. On Android the Files app keeps GPS and allows many photos.
function Pickers({ pick, first }) {
  const on = (e) => { e.target.files.length && pick(e.target.files); e.target.value = '' }
  return (
    <div className="su-pickers">
      <label className={'btn' + (first ? ' pri' : '')}><i className="fa-solid fa-images" /> {first ? 'From gallery' : 'Add from gallery'}<input type="file" accept="image/*" multiple hidden onChange={on} /></label>
      <label className="btn"><i className="fa-solid fa-folder-open" /> {first ? 'From Files' : 'Add from Files'}<input type="file" accept="image/jpeg,image/png,image/heic,image/heif,.jpg,.jpeg,.png,.heic,.heif" multiple hidden onChange={on} /></label>
    </div>
  )
}
