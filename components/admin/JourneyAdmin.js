'use client'
import { useState } from 'react'
import { uploadPhoto } from './upload'

// Up to 2 photos for each step of "The journey." on the home page.
const json = async (url, method, body) => {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'Something went wrong')
  return j
}

export default function JourneyAdmin({ steps, initial, run }) {
  const [rows, setRows] = useState(initial)
  const [busy, setBusy] = useState('')

  const add = async (step, files) => {
    const room = 2 - rows.filter((r) => r.step === step.year).length
    const list = [...files].slice(0, room)
    for (const f of list) {
      setBusy(step.year)
      try {
        const up = await uploadPhoto(f)
        const row = await json('/api/admin/journey', 'POST', { step: step.year, url: up.url, orig: up.orig })
        setRows((r) => [...r, row])
      } catch (e) { alert(e.message) }
    }
    setBusy('')
  }
  const del = (p) => confirm('Delete this photo?') && run(async () => { await json('/api/admin/journey?id=' + p.id, 'DELETE'); setRows((r) => r.filter((x) => x.id !== p.id)) }, 'Photo deleted')
  const front = (p) => run(async () => { await json('/api/admin/journey', 'PATCH', { id: p.id, front: true }); setRows((r) => r.map((x) => (x.step === p.step ? { ...x, sort: x.id === p.id ? 0 : 1 } : x))) }, 'Front photo changed')

  return (
    <>
      <div className="ad-hd"><div><h1>Journey</h1><p>Add 1–2 photos to each step of “The journey.” on the home page. Steps without photos show “Photo coming soon”.</p></div></div>
      <div className="jy-list">
        {steps.map((s) => {
          const mine = rows.filter((r) => r.step === s.year).sort((a, b) => a.sort - b.sort || a.id - b.id)
          return (
            <div key={s.year} className="ad-card jy">
              <div className="jy-hd"><span className="jy-ic"><i className={s.icon} /></span><div><small>{s.year}</small><b>{s.title}</b></div><em>{mine.length}/2</em></div>
              <div className="jy-ph">
                {mine.map((p, i) => (
                  <div key={p.id} className="jy-p">
                    <img src={p.url} alt="" />
                    {i === 0 && mine.length > 1 && <span className="ad-pill ok">Front</span>}
                    <div className="jy-act">{i > 0 && <button className="ad-ib" onClick={() => front(p)} title="Put in front"><i className="fa-regular fa-star" /></button>}<button className="ad-ib danger" onClick={() => del(p)} title="Delete"><i className="fa-regular fa-trash-can" /></button></div>
                  </div>
                ))}
                {mine.length < 2 && (
                  <label className="jy-add">
                    {busy === s.year ? <><i className="fa-solid fa-spinner fa-spin" /><span>Uploading…</span></> : <><i className="fa-solid fa-plus" /><span>Add photo</span></>}
                    <input type="file" accept="image/*" multiple={mine.length === 0} hidden disabled={!!busy} onChange={(e) => { e.target.files.length && add(s, e.target.files); e.target.value = '' }} />
                  </label>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
