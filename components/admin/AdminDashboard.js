'use client'
import { useState } from 'react'
import { uploadImage } from './upload'

const d = (s) => new Date(s).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

export default function AdminDashboard({ posts, xposts: initX, messages, subs, dbReady, blobReady }) {
  const [tab, setTab] = useState('blog')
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
        <div><span className="brand" style={{ fontSize: 18 }}>KHANHUET<i /></span><h1 style={{ fontSize: 40, marginTop: 10 }}>Admin</h1></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a className="btn" href="/" target="_blank">View site</a>
          <a className="btn pri" href="/admin/blog/new"><i className="fa-solid fa-plus" /> New post</a>
          <form action="/api/logout" method="post"><button className="btn">Sign out</button></form>
        </div>
      </div>
      {!dbReady && <p className="err">Database is not connected yet. Add DATABASE_URL in Vercel (see README).</p>}
      {!blobReady && <p className="err">Image uploads are off. Connect Vercel Blob (see README).</p>}
      <div className="tabs" role="tablist">
        {[['blog', `Blog posts (${posts.length})`], ['x', `X posts (${xposts.length})`], ['inbox', `Messages (${messages.length})`], ['subs', `Subscribers (${subs.length})`]].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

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
