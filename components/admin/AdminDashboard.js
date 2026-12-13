'use client'
import { useState } from 'react'
import { uploadImage } from './upload'

const d = (s) => new Date(s).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

export default function AdminDashboard({ posts, xposts: initX, messages, subs, photos: initP, defaultPhotos, dbReady, blobReady }) {
  const [tab, setTab] = useState('photos')
  const [photos, setPhotos] = useState(initP)
  const photoReq = async (method, body, q = '') => {
    setBusy(true); setErr('')
    const r = await fetch('/api/admin/photos' + q, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
    const j = await r.json()
    if (r.ok) setPhotos(j); else setErr(j.error)
    setBusy(false)
  }
  const addPhoto = async (file) => {
    try { setBusy(true); const url = await uploadImage(file, { ratio: 4 / 5, maxW: 1000 }); await photoReq('POST', { url }) } catch (e) { setErr(e.message); setBusy(false) }
  }
  const movePhoto = (i, d) => {
    const ids = photos.map((p) => p.id); const j = i + d
    if (j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    photoReq('PATCH', { order: ids })
  }
  const [xposts, setX] = useState(initX)
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const addX = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    const r = await fetch('/api/admin/xposts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) })
    const j = await r.json()
    if (r.ok) { setX((x) => [j, ...x.filter((y) => y.id !== j.id)]); setUrl('') } else setErr(j.error)
    setBusy(false)
  }
  const patchX = async (p, change) => {
    const r = await fetch('/api/admin/xposts', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...p, ...change }) })
    if (r.ok) { const j = await r.json(); setX((x) => x.map((y) => (y.id === j.id ? j : y))) }
  }
  const delX = async (id) => {
    if (!confirm('Remove this post from the website?')) return
    await fetch('/api/admin/xposts?id=' + id, { method: 'DELETE' })
    setX((x) => x.filter((y) => y.id !== id))
  }
  const picX = async (p, file) => {
    try { setBusy(true); const image = await uploadImage(file, { ratio: 16 / 9, maxW: 1200 }); await patchX(p, { image }) } catch (e) { setErr(e.message) }
    setBusy(false)
  }

  return (
    <>
      <div className="adm-top">
        <div><span className="brand" style={{ fontSize: 18 }}>KHANHUET</span><h1 style={{ fontSize: 40, marginTop: 10 }}>Admin</h1></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a className="btn" href="/" target="_blank">View site</a>
          <a className="btn pri" href="/admin/blog/new"><i className="fa-solid fa-plus" /> New post</a>
          <a className="btn" href="/admin/blog/new?cat=hackathon"><i className="fa-solid fa-trophy" /> New hackathon post</a>
          <form action="/api/logout" method="post"><button className="btn">Sign out</button></form>
        </div>
      </div>
      {!dbReady && <p className="err">Database is not connected yet. Add DATABASE_URL in Vercel (see README).</p>}
      {!blobReady && <p className="err">Image uploads are off. Connect Vercel Blob (see README).</p>}
      <div className="tabs" role="tablist">
        {[['photos', `Home photos (${photos.length}/5)`], ['blog', `Blog posts (${posts.length})`], ['x', `X posts (${xposts.length})`], ['inbox', `Messages (${messages.length})`], ['subs', `Subscribers (${subs.length})`]].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === 'photos' && (
        <div className="card" style={{ padding: 20 }}>
          <b>Home page photos</b>
          <p className="note" style={{ margin: '4px 0 16px' }}>Up to 5 photos. They change every 5 seconds in this order. Photos are cropped to 4:5 automatically.{photos.length === 0 && ' Until you add one here, the site shows the built-in photos below.'}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 12 }}>
            {(photos.length ? photos : defaultPhotos.map((url, i) => ({ id: 'd' + i, url, builtin: true }))).map((p, i) => (
              <div key={p.id} style={{ display: 'grid', gap: 6 }}>
                <img src={p.url} alt={`Photo ${i + 1}`} style={{ width: '100%', aspectRatio: '4/5', objectFit: 'cover', borderRadius: 12, border: '1px solid var(--line)', opacity: p.builtin ? 0.6 : 1 }} />
                {p.builtin ? <small className="upd">built-in #{i + 1}</small> : (
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className="hbtn" onClick={() => movePhoto(i, -1)} disabled={busy || i === 0} aria-label="Move left"><i className="fa-solid fa-arrow-left" /></button>
                    <button className="hbtn" onClick={() => movePhoto(i, 1)} disabled={busy || i === photos.length - 1} aria-label="Move right"><i className="fa-solid fa-arrow-right" /></button>
                    <button className="hbtn" style={{ marginLeft: 'auto', color: 'var(--coral)' }} onClick={() => confirm('Remove this photo?') && photoReq('DELETE', null, '?id=' + p.id)} disabled={busy} aria-label="Delete"><i className="fa-solid fa-trash" /></button>
                  </div>
                )}
              </div>
            ))}
            {photos.length < 5 && (
              <label className="drop" style={{ aspectRatio: '4/5' }}>
                <input type="file" accept="image/*" onChange={(e) => { e.target.files[0] && addPhoto(e.target.files[0]); e.target.value = '' }} aria-label="Add photo" />
                <span><i className="fa-solid fa-plus" style={{ fontSize: 22, display: 'block', marginBottom: 6 }} />{busy ? 'Uploading…' : 'Add photo'}</span>
              </label>
            )}
          </div>
          {err && <p className="err">{err}</p>}
        </div>
      )}

      {tab === 'blog' && (
        <div className="rows">
          {posts.length === 0 && <p className="note">No posts yet. Click “New post”.</p>}
          {posts.map((p) => (
            <div key={p.id} className="card row">
              {p.cover ? <img src={p.cover} alt="" /> : <span className="chip">no cover</span>}
              <div className="grow"><b>{p.title}</b><br /><small className="upd">/blog/{p.slug} · {d(p.updated_at)}</small></div>
              <span className={'st ' + (p.status === 'published' ? 'live' : 'test')}>{p.status}</span>
              <a className="btn" href={`/admin/blog/${p.id}`}><i className="fa-solid fa-pen" /> Edit</a>
              {p.status === 'published' && <a className="btn" href={`/blog/${p.slug}`} target="_blank">View</a>}
            </div>
          ))}
        </div>
      )}

      {tab === 'x' && (
        <>
          <form className="card" onSubmit={addX} style={{ padding: 20, display: 'grid', gap: 10, marginBottom: 14 }}>
            <b>Add a post from X</b>
            <p className="note" style={{ margin: 0 }}>Paste the link of your post. The text is filled in automatically. Then add a picture if the post has one. The home page shows the newest 4.</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://x.com/0xKevin42069/status/…" style={{ flex: '1 1 300px' }} required />
              <button className="btn pri" disabled={busy}>{busy ? 'Working…' : 'Add post'}</button>
            </div>
            {err && <p className="err" style={{ margin: 0 }}>{err}</p>}
          </form>
          <div className="rows">
            {xposts.map((p) => (
              <div key={p.id} className="card row" style={{ alignItems: 'flex-start' }}>
                {p.image ? <img src={p.image} alt="" /> : <span className="chip">no picture</span>}
                <div className="grow">
                  <textarea defaultValue={p.text} rows={3} onBlur={(e) => e.target.value !== p.text && patchX(p, { text: e.target.value })} aria-label="Post text" />
                  <small className="upd"><a href={p.url} target="_blank" rel="noopener">{p.url}</a> {p.posted && '· ' + p.posted}</small>
                </div>
                <label className="btn" style={{ cursor: 'pointer' }}><i className="fa-regular fa-image" /> Picture<input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && picX(p, e.target.files[0])} /></label>
                {p.image && <button className="btn" onClick={() => patchX(p, { image: '' })}>Remove picture</button>}
                <button className="btn danger" onClick={() => delX(p.id)}><i className="fa-solid fa-trash" /></button>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'inbox' && (
        <div className="rows">
          {messages.length === 0 && <p className="note">No messages yet.</p>}
          {messages.map((m) => (
            <div key={m.id} className="card row" style={{ alignItems: 'flex-start' }}>
              <div className="grow"><span className="chip">{m.kind}</span> <b>{m.name}</b> · {m.contact}<p style={{ margin: '8px 0 0', color: '#C9D0D9', whiteSpace: 'pre-line' }}>{m.body}</p></div>
              <small className="upd">{d(m.created_at)}</small>
            </div>
          ))}
        </div>
      )}

      {tab === 'subs' && (
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <b>{subs.length} subscribers</b>
            <button className="btn" onClick={() => navigator.clipboard.writeText(subs.map((s) => s.email).join('\n'))}><i className="fa-regular fa-copy" /> Copy all emails</button>
          </div>
          {subs.map((s) => <div key={s.email} className="stt" style={{ padding: '6px 0', borderTop: '1px solid var(--line)' }}><span>{s.email}</span><span>{d(s.created_at)}</span></div>)}
        </div>
      )}
    </>
  )
}
