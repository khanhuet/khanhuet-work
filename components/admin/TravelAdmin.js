'use client'
import { useMemo, useState } from 'react'
import { PLACES } from '@/content/places'
import { photoInfo, uploadPhoto } from './upload'
import SmartUpload from './SmartUpload'
import { useSel, BulkBar, Check, pinFirst } from './bulk'

const json = async (url, method, body) => {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'Something went wrong')
  return j
}

export default function TravelAdmin({ initial, run, busy }) {
  const [trips, setTrips] = useState(initial)
  const [open, setOpen] = useState(null)
  const [form, setForm] = useState({ place: '', name: '', year: new Date().getFullYear(), text: '' })
  const [q, setQ] = useState('')
  const [prog, setProg] = useState('')
  const [showNew, setShowNew] = useState(initial.length === 0)
  const [smart, setSmart] = useState(false)
  const trip = trips.find((t) => t.dbId === open)
  const places = useMemo(() => PLACES.filter(([k, n, r]) => !q || (n + ' ' + r).toLowerCase().includes(q.toLowerCase())), [q])
  let shown = 0
  const onHome = trips.map((t) => !t.hidden && shown++ < 6)

  const create = (e) => { e.preventDefault(); run(async () => {
    const r = await json('/api/admin/trips', 'POST', form)
    setTrips((t) => [{ dbId: r.id, id: r.slug, name: r.name, year: String(r.year), region: r.region, place: r.place, photos: [], hidden: false }, ...t])
    setForm({ place: '', name: '', year: form.year, text: '' }); setQ(''); setShowNew(false); setOpen(r.id)
  }, 'Album created. Now add photos.') }
  const move = (i, dir) => run(async () => { await json('/api/admin/trips', 'PATCH', { id: trips[i].dbId, move: dir < 0 ? 'up' : 'down' }); setTrips((t) => { const n = [...t]; [n[i], n[i + dir]] = [n[i + dir], n[i]]; return n }) })
  const sel = useSel()
  const pin = (t) => run(async () => { await json('/api/admin/trips', 'PATCH', { id: t.dbId, pinned: !t.pinned }); setTrips((x) => pinFirst(x.map((y) => (y.dbId === t.dbId ? { ...y, pinned: !t.pinned } : y)))) }, t.pinned ? 'Unpinned' : 'Pinned: shown first on the home page')
  const bulkT = (ids, change, ok) => run(async () => { for (const id of ids) await json('/api/admin/trips', 'PATCH', { id, ...change }); setTrips((x) => pinFirst(x.map((y) => (ids.includes(y.dbId) ? { ...y, ...change } : y)))); sel.clear() }, ok)
  const hide = (t) => run(async () => { await json('/api/admin/trips', 'PATCH', { id: t.dbId, hidden: !t.hidden }); setTrips((x) => x.map((y) => (y.dbId === t.dbId ? { ...y, hidden: !t.hidden } : y))) }, t.hidden ? 'Album shown' : 'Album hidden')
  const remove = (t) => confirm(`Delete the album “${t.name}” and all its photos?`) && run(async () => { await json('/api/admin/trips?id=' + t.dbId, 'DELETE'); setTrips((x) => x.filter((y) => y.dbId !== t.dbId)); setOpen(null) }, 'Album deleted')
  const saveInfo = (t, change) => run(async () => { const n = { ...t, ...change }; await json('/api/admin/trips', 'PATCH', { id: t.dbId, name: n.name, place: n.place, year: n.year, text: n.text }); setTrips((x) => x.map((y) => (y.dbId === t.dbId ? n : y))) }, 'Saved')

  const addPhotos = async (t, files) => {
    const list = [...files].slice(0, 200 - t.photos.length)
    let done = 0, fail = 0
    for (const f of list) {
      setProg(`Uploading ${done + 1} / ${list.length}…`)
      try {
        const up = await uploadPhoto(f, await photoInfo(f))
        const row = await json('/api/admin/trip-photos', 'POST', { trip_id: t.dbId, ...up })
        const p = { id: row.id, src: row.url, orig: row.orig || '', date: up.taken, note: '' }
        setTrips((x) => x.map((y) => (y.dbId === t.dbId ? { ...y, photos: [...y.photos, p] } : y)))
        done++
      } catch (e) { fail++; console.error(e) }
    }
    setProg(fail ? `${done} added, ${fail} failed` : `${done} photos added`)
    setTimeout(() => setProg(''), 4000)
  }
  const editPhoto = (t, p, change) => run(async () => { const n = { ...p, ...change }; await json('/api/admin/trip-photos', 'PATCH', { id: p.id, note: n.note, taken: n.date }); setTrips((x) => x.map((y) => (y.dbId === t.dbId ? { ...y, photos: y.photos.map((z) => (z.id === p.id ? n : z)) } : y))) })
  const coverPhoto = (t, p) => run(async () => { await json('/api/admin/trip-photos', 'PATCH', { id: p.id, cover: true }); setTrips((x) => x.map((y) => (y.dbId === t.dbId ? { ...y, photos: [p, ...y.photos.filter((z) => z.id !== p.id)] } : y))) }, 'Cover changed')
  const movePhoto = (t, p, to) => run(async () => { await json('/api/admin/trip-photos', 'PATCH', { id: p.id, move_to: to }); setTrips((x) => x.map((y) => (y.dbId === t.dbId ? { ...y, photos: y.photos.filter((z) => z.id !== p.id) } : y.dbId === to ? { ...y, photos: [...y.photos, p] } : y))) }, 'Photo moved')
  const delPhoto = (t, p) => confirm('Delete this photo?') && run(async () => { await json('/api/admin/trip-photos?id=' + p.id, 'DELETE'); setTrips((x) => x.map((y) => (y.dbId === t.dbId ? { ...y, photos: y.photos.filter((z) => z.id !== p.id) } : y))) }, 'Photo deleted')

  if (trip) return (
    <>
      <div className="ad-hd">
        <div><button className="ad-link" style={{ paddingLeft: 0 }} onClick={() => setOpen(null)}><i className="fa-solid fa-arrow-left" /> All albums</button><h1>{trip.name}</h1><p>{trip.year} · {trip.region} · {trip.photos.length} / 200 photos</p></div>
        <div style={{ display: 'flex', gap: 8 }}><a className="btn" href={'/travel/' + trip.id} target="_blank">View album</a>
          <label className="btn pri" style={{ cursor: 'pointer' }}><i className="fa-solid fa-upload" /> Add photos<input type="file" accept="image/*" multiple hidden onChange={(e) => { e.target.files.length && addPhotos(trip, e.target.files); e.target.value = '' }} /></label></div>
      </div>
      {prog && <div className="ad-prog"><i className="fa-solid fa-spinner fa-spin" /> {prog}</div>}
      <div className="ad-card ad-form">
        <label>Name<input defaultValue={trip.name} onBlur={(e) => e.target.value !== trip.name && saveInfo(trip, { name: e.target.value })} /></label>
        <label>Year<input type="number" defaultValue={trip.year} onBlur={(e) => e.target.value !== trip.year && saveInfo(trip, { year: e.target.value })} /></label>
        <label className="full">Short story (optional)<textarea rows={2} defaultValue={trip.text} onBlur={(e) => e.target.value !== (trip.text || '') && saveInfo(trip, { text: e.target.value })} placeholder="A line about this trip" /></label>
      </div>
      <p className="note">Each photo is saved twice: a light 2000px copy for the site and the full-quality original for the Download button (its GPS location is removed). The date is read from the photo itself; change it or add a note under each photo. The first photo is the cover.</p>
      {!trip.photos.length && <label className="ad-empty" style={{ cursor: 'pointer' }}><i className="fa-solid fa-images" /><p>Drop in photos from your iPhone or Canon.</p><span className="btn pri">Choose photos</span><input type="file" accept="image/*" multiple hidden onChange={(e) => { e.target.files.length && addPhotos(trip, e.target.files); e.target.value = '' }} /></label>}
      <div className="ad-pgrid">
        {trip.photos.map((p, i) => (
          <div key={p.id} className="ad-pc">
            <div className="ad-pimg"><img src={p.src} alt="" loading="lazy" />{i === 0 && <span className="ad-pill ok">Cover</span>}</div>
            <input type="date" defaultValue={p.date} onBlur={(e) => e.target.value !== p.date && editPhoto(trip, p, { date: e.target.value })} aria-label="Date taken" />
            <input defaultValue={p.note} placeholder="Note" onBlur={(e) => e.target.value !== p.note && editPhoto(trip, p, { note: e.target.value })} aria-label="Note" />
            <div className="ad-act">{i > 0 && <button className="ad-ib" onClick={() => coverPhoto(trip, p)} title="Make cover"><i className="fa-regular fa-star" /></button>}<label className="ad-ib ad-mv" title="Move to another album"><i className="fa-solid fa-arrow-right-arrow-left" /><select value="" onChange={(e) => e.target.value && movePhoto(trip, p, Number(e.target.value))} aria-label="Move to another album"><option value="">Move to…</option>{trips.filter((x) => x.dbId !== trip.dbId).map((x) => <option key={x.dbId} value={x.dbId}>{x.name} ({x.year})</option>)}</select></label><button className="ad-ib danger" onClick={() => delPhoto(trip, p)} title="Delete"><i className="fa-regular fa-trash-can" /></button></div>
          </div>
        ))}
      </div>
    </>
  )

  return (
    <>
      <div className="ad-hd"><div><h1>Travel albums</h1><p>The home page shows the first 6 visible albums. /travel shows all of them by year. Up to 200 photos per album.</p></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className="btn" onClick={() => setShowNew(!showNew)}><i className={'fa-solid ' + (showNew ? 'fa-xmark' : 'fa-plus')} /> {showNew ? 'Close' : 'New album'}</button><button className="btn pri" onClick={() => setSmart(true)}><i className="fa-solid fa-wand-magic-sparkles" /> Upload from phone</button></div></div>
      {smart && <SmartUpload trips={trips} onClose={() => setSmart(false)}
        onAlbum={(a) => setTrips((t) => [a, ...t])}
        onPhoto={(id, p) => setTrips((x) => x.map((y) => (y.dbId === id ? { ...y, photos: [...y.photos, p] } : y)))} />}
      {showNew && <form className="ad-card ad-form" onSubmit={create}>
        <label className="full">Place<div className="ad-place">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a place: Ha Giang, Hue, Con Dao…" />
          <div className="ad-place-list">{places.map(([k, n, r]) => <button type="button" key={k} className={form.place === k ? 'on' : ''} onClick={() => setForm({ ...form, place: k, name: form.name || n })}>{n}<small>{r}</small></button>)}</div>
        </div></label>
        <label>Album name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ha Giang loop" required /></label>
        <label>Year<input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} /></label>
        <div className="full" style={{ display: 'flex', justifyContent: 'flex-end' }}><button className="btn pri" disabled={busy || !form.place}><i className="fa-solid fa-plus" /> Create album</button></div>
      </form>}
      <div className="ad-list">
        <BulkBar s={sel} ids={trips.map((t) => t.dbId).filter(Boolean)} actions={[
          ['fa-solid fa-thumbtack', 'Pin', (ids) => bulkT(ids, { pinned: true }, 'Pinned: shown first on the home page')],
          ['fa-solid fa-thumbtack-slash', 'Unpin', (ids) => bulkT(ids, { pinned: false }, 'Unpinned')],
          ['fa-regular fa-eye', 'Show', (ids) => bulkT(ids, { hidden: false }, 'Shown')],
          ['fa-regular fa-eye-slash', 'Hide', (ids) => bulkT(ids, { hidden: true }, 'Hidden')],
        ]} />
        {trips.map((t, i) => (
          <div key={t.dbId || t.id} className={'ad-row' + (t.hidden ? ' is-hidden' : '') + (sel.has(t.dbId) ? ' is-sel' : '')}>
            {t.dbId && <Check s={sel} id={t.dbId} />}
            <div className="ad-th wide" style={{ background: t.cover ? `linear-gradient(135deg,${t.cover})` : undefined }}>{t.photos[0] ? <img src={t.photos[0].src} alt="" /> : <i className="fa-solid fa-mountain-sun" />}</div>
            <div className="ad-main"><b>{t.name}</b><div className="ad-meta">{onHome[i] && <span className="ad-pill ok">On home</span>}{t.pinned && <span className="ad-pill pin"><i className="fa-solid fa-thumbtack" /> Pinned</span>}{t.hidden && <span className="ad-pill hid">Hidden</span>}<span>{t.year}</span><span>{t.region}</span><span>{t.photos.length} photos</span></div></div>
            <div className="ad-act">
              {t.dbId && <button className={'ad-ib pin' + (t.pinned ? ' on' : '')} onClick={() => pin(t)} title={t.pinned ? 'Pinned: click to unpin' : 'Pin to the top'}><i className="fa-solid fa-thumbtack" /></button>}
              <button className="ad-ib" onClick={() => move(i, -1)} disabled={i === 0} title="Move up"><i className="fa-solid fa-arrow-up" /></button>
              <button className="ad-ib" onClick={() => move(i, 1)} disabled={i === trips.length - 1} title="Move down"><i className="fa-solid fa-arrow-down" /></button>
              <button className={'ad-ib' + (t.hidden ? ' off' : '')} onClick={() => hide(t)} title="Show / hide"><i className={'fa-regular ' + (t.hidden ? 'fa-eye-slash' : 'fa-eye')} /></button>
              <button className="ad-ib" onClick={() => setOpen(t.dbId)} title="Open album"><i className="fa-solid fa-images" /></button>
              <button className="ad-ib danger" onClick={() => remove(t)} title="Delete"><i className="fa-regular fa-trash-can" /></button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
