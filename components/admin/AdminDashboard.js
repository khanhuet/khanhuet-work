'use client'
import { useEffect, useState } from 'react'
import { useSel, BulkBar, Check, pinFirst } from './bulk'
import { uploadImage } from './upload'
import { RESULTS } from '@/content/hackathons'
import { TOGETHER_NAMES } from '@/content/together'
import TravelAdmin from './TravelAdmin'
import JourneyAdmin from './JourneyAdmin'
import ProjectsAdmin from './ProjectsAdmin'

const d = (s) => (s ? new Date(s).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '')
const json = async (url, method, body) => {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'Something went wrong')
  return j
}

// Swap item i with its neighbour in a list (dir -1 = up, +1 = down)
const swap = (list, i, dir) => {
  const j = i + dir
  if (j < 0 || j >= list.length) return list
  const n = [...list]; [n[i], n[j]] = [n[j], n[i]]
  return n
}

function Actions({ i, n, hidden, pinned, onPin, onMove, onHide, onDelete, children }) {
  return (
    <div className="ad-act">
      {onPin && <button className={'ad-ib pin' + (pinned ? ' on' : '')} onClick={onPin} title={pinned ? 'Pinned: click to unpin' : 'Pin to the top'} aria-label={pinned ? 'Unpin' : 'Pin'}><i className="fa-solid fa-thumbtack" /></button>}
      <button className="ad-ib" onClick={() => onMove(-1)} disabled={i === 0} title="Move up" aria-label="Move up"><i className="fa-solid fa-arrow-up" /></button>
      <button className="ad-ib" onClick={() => onMove(1)} disabled={i === n - 1} title="Move down" aria-label="Move down"><i className="fa-solid fa-arrow-down" /></button>
      <button className={'ad-ib' + (hidden ? ' off' : '')} onClick={onHide} title={hidden ? 'Hidden: click to show' : 'Visible: click to hide'} aria-label={hidden ? 'Show' : 'Hide'}><i className={'fa-regular ' + (hidden ? 'fa-eye-slash' : 'fa-eye')} /></button>
      {children}
      <button className="ad-ib danger" onClick={onDelete} title="Delete" aria-label="Delete"><i className="fa-regular fa-trash-can" /></button>
    </div>
  )
}

export default function AdminDashboard({ trips = [], posts: initPosts, xposts: initX, messages, subs, photos: initP, defaultPhotos, dbReady, blobReady, journey = [], journeyPhotos = [], projects = [] }) {
  const [tab, setTab] = useState('home')
  const [more, setMore] = useState(false)
  const [q, setQ] = useState('')
  const hit = (...t) => !q || t.join(' ').toLowerCase().includes(q.toLowerCase())
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(['', ''])
  const flash = (t, bad) => { setMsg([t, bad ? 'bad' : 'ok']); setTimeout(() => setMsg(['', '']), 3500) }
  const run = async (fn, ok) => { setBusy(true); try { await fn(); ok && flash(ok) } catch (e) { flash(e.message, true) } setBusy(false) }

  // ---------- home photos ----------
  const [photos, setPhotos] = useState(initP)
  const addPhoto = (file) => run(async () => { const url = await uploadImage(file, { ratio: 4 / 5, maxW: 1000 }); setPhotos(await json('/api/admin/photos', 'POST', { url })) }, 'Photo added')
  const movePhoto = (i, dir) => run(async () => { const n = swap(photos, i, dir); setPhotos(await json('/api/admin/photos', 'PATCH', { order: n.map((p) => p.id) })) })
  const delPhoto = (id) => confirm('Remove this photo?') && run(async () => setPhotos(await json('/api/admin/photos?id=' + id, 'DELETE')), 'Photo removed')

  // ---------- X posts ----------
  const [xs, setX] = useState(initX)
  const pinX = (p) => run(async () => { await json('/api/admin/xposts', 'PATCH', { id: p.id, pinned: !p.pinned }); setX((l) => pinFirst(l.map((y) => (y.id === p.id ? { ...y, pinned: !p.pinned } : y)))) }, p.pinned ? 'Unpinned' : 'Pinned: it now shows on the home page first')
  const bulkX = (ids, change, ok) => run(async () => { await json('/api/admin/xposts', 'PATCH', { ids, ...change }); setX((l) => pinFirst(l.map((y) => (ids.includes(y.id) ? { ...y, ...change } : y)))); xsel.clear() }, ok)
  const bulkDelX = (ids) => confirm(`Delete ${ids.length} X post(s) from the website?`) && run(async () => { await json('/api/admin/xposts?ids=' + ids.join(','), 'DELETE'); setX((l) => l.filter((y) => !ids.includes(y.id))); xsel.clear() }, 'Deleted')
  const [url, setUrl] = useState('')
  const [editX, setEditX] = useState(null)
  const addX = (e) => { e.preventDefault(); run(async () => { const j = await json('/api/admin/xposts', 'POST', { url }); setX((x) => [j, ...x.filter((y) => y.id !== j.id)]); setUrl('') }, 'Post added: text and picture filled in from X') }
  const moveX = (i, dir) => run(async () => { await json('/api/admin/xposts', 'PATCH', { id: xs[i].id, move: dir < 0 ? 'up' : 'down' }); setX(swap(xs, i, dir)) })
  const hideX = (p) => run(async () => { await json('/api/admin/xposts', 'PATCH', { id: p.id, hidden: !p.hidden }); setX((x) => x.map((y) => (y.id === p.id ? { ...y, hidden: !p.hidden } : y))) }, p.hidden ? 'Shown on the site' : 'Hidden from the site')
  const delX = (p) => confirm('Delete this X post from the website?') && run(async () => { await json('/api/admin/xposts?id=' + p.id, 'DELETE'); setX((x) => x.filter((y) => y.id !== p.id)) }, 'Deleted')
  const saveX = (p, change) => run(async () => { const j = await json('/api/admin/xposts', 'PATCH', { id: p.id, text: p.text, image: p.image, ...change }); setX((x) => x.map((y) => (y.id === p.id ? { ...y, ...j } : y))) }, 'Saved')
  const refetchX = (p) => run(async () => { const j = await json('/api/admin/xposts', 'POST', { url: p.url }); setX((x) => x.map((y) => (y.id === j.id ? { ...y, ...j } : y))) }, 'Updated from X')
  const picX = (p, file) => run(async () => { const image = await uploadImage(file, { ratio: 16 / 9, maxW: 1200 }); await saveX(p, { image }) })
  let shown = 0
  const onHome = xs.map((p) => !p.hidden && shown++ < 4)

  // ---------- blog + hackathon posts ----------
  const [posts, setPosts] = useState(initPosts)
  const ps = useSel(), xsel = useSel()
  useEffect(() => { ps.clear(); xsel.clear() }, [tab]) // eslint-disable-line
  const pinPost = (p) => run(async () => { await json('/api/admin/posts', 'PATCH', { id: p.id, pinned: !p.pinned }); setPosts((l) => pinFirst(l.map((y) => (y.id === p.id ? { ...y, pinned: !p.pinned } : y)))) }, p.pinned ? 'Unpinned' : 'Pinned to the top')
  const bulkPosts = (ids, change, ok) => run(async () => {
    await json('/api/admin/posts', 'PATCH', { ids, ...change })
    setPosts((l) => pinFirst(l.map((y) => (ids.includes(y.id) ? { ...y, ...change, ...(change.status === 'published' && !y.published_at ? { published_at: new Date().toISOString() } : {}) } : y))))
    ps.clear()
  }, ok)
  const bulkDelPosts = (ids) => confirm(`Delete ${ids.length} post(s) for good?`) && run(async () => { await json('/api/admin/posts?ids=' + ids.join(','), 'DELETE'); setPosts((l) => l.filter((y) => !ids.includes(y.id))); ps.clear() }, 'Deleted')
  const blog = posts.filter((p) => p.category !== 'Hackathon' && !TOGETHER_NAMES.includes(p.category))
  const together = posts.filter((p) => TOGETHER_NAMES.includes(p.category))
  const hacks = posts.filter((p) => p.category === 'Hackathon')
  const movePost = (list, i, dir) => run(async () => {
    const a = list[i], b = list[i + dir]; if (!b) return
    await json('/api/admin/posts', 'PATCH', { id: a.id, move: dir < 0 ? 'up' : 'down' })
    setPosts((ps) => { const n = [...ps]; const ia = n.findIndex((p) => p.id === a.id), ib = n.findIndex((p) => p.id === b.id); [n[ia], n[ib]] = [n[ib], n[ia]]; return n })
  })
  const hidePost = (p) => run(async () => { await json('/api/admin/posts', 'PATCH', { id: p.id, hidden: !p.hidden }); setPosts((ps) => ps.map((y) => (y.id === p.id ? { ...y, hidden: !p.hidden } : y))) }, p.hidden ? 'Shown on the site' : 'Hidden from the site')
  const delPost = (p) => confirm(`Delete “${p.title}” for good?`) && run(async () => { await json('/api/admin/posts?id=' + p.id, 'DELETE'); setPosts((ps) => ps.filter((y) => y.id !== p.id)) }, 'Deleted')

  const NAV = [
    ['home', 'fa-solid fa-gauge', 'Overview'],
    ['photos', 'fa-regular fa-image', 'Home photos', `${photos.length}/5`],
    ['x', 'fa-brands fa-x-twitter', 'Latest on X', xs.length],
    ['projects', 'fa-solid fa-cubes', 'Projects', projects.length],
    ['travel', 'fa-solid fa-earth-asia', 'Travel', trips.length],
    ['journey', 'fa-solid fa-route', 'Journey', journeyPhotos.length],
    ['blog', 'fa-solid fa-pen-nib', 'Blog', blog.length],
    ['together', 'fa-solid fa-people-group', 'Together', together.length],
    ['hack', 'fa-solid fa-trophy', 'Hackathons', hacks.length],
    ['inbox', 'fa-regular fa-envelope', 'Messages', messages.length],
    ['subs', 'fa-regular fa-bell', 'Subscribers', subs.length],
  ]

  const PostList = ({ list: all, kind }) => { const list = all.filter((p) => hit(p.title, p.category, p.event)); return (
    <div className="ad-list">
      <BulkBar s={ps} ids={list.map((p) => p.id)} actions={[
        ['fa-solid fa-paper-plane', 'Publish', (ids) => bulkPosts(ids, { status: 'published' }, `${ids.length} published`)],
        ['fa-regular fa-file', 'Make draft', (ids) => bulkPosts(ids, { status: 'draft' }, 'Moved to drafts')],
        ['fa-solid fa-thumbtack', 'Pin', (ids) => bulkPosts(ids, { pinned: true }, 'Pinned to the top')],
        ['fa-solid fa-thumbtack-slash', 'Unpin', (ids) => bulkPosts(ids, { pinned: false }, 'Unpinned')],
        ['fa-regular fa-eye', 'Show', (ids) => bulkPosts(ids, { hidden: false }, 'Shown')],
        ['fa-regular fa-eye-slash', 'Hide', (ids) => bulkPosts(ids, { hidden: true }, 'Hidden')],
        ['fa-regular fa-trash-can', 'Delete', bulkDelPosts, true],
      ]} />
      {list.length === 0 && <div className="ad-empty"><i className={kind === 'hack' ? 'fa-solid fa-trophy' : 'fa-solid fa-pen-nib'} /><p>Nothing here yet.</p><a className="btn pri" href={kind === 'hack' ? '/admin/blog/new?cat=hackathon' : kind === 'together' ? '/admin/blog/new?cat=together' : '/admin/blog/new'}><i className="fa-solid fa-plus" /> Write the first one</a></div>}
      {list.map((p, i) => (
        <div key={p.id} className={'ad-row' + (p.hidden ? ' is-hidden' : '') + (ps.has(p.id) ? ' is-sel' : '')}>
          <Check s={ps} id={p.id} />
          <div className="ad-th">{p.cover ? <img src={p.cover} alt="" /> : <i className={kind === 'hack' ? 'fa-solid fa-trophy' : 'fa-solid fa-pen-nib'} />}</div>
          <div className="ad-main">
            <b>{p.title}</b>
            <div className="ad-meta">
              <span className={'ad-pill ' + (p.status === 'published' ? 'ok' : 'draft')}>{p.status === 'published' ? 'Published' : 'Draft'}</span>
              {p.pinned && <span className="ad-pill pin"><i className="fa-solid fa-thumbtack" /> Pinned</span>}
              {p.hidden && <span className="ad-pill hid">Hidden</span>}
              {kind === 'hack' && p.result && <span className="ad-pill" style={{ color: RESULTS[p.result]?.color }}><i className={RESULTS[p.result]?.icon} /> {RESULTS[p.result]?.label}</span>}
              <span>{kind === 'hack' ? p.event : p.category}</span><span>{d(p.published_at || p.updated_at)}</span>
            </div>
          </div>
          <Actions i={i} n={list.length} hidden={p.hidden} pinned={p.pinned} onPin={() => pinPost(p)} onMove={(dir) => movePost(list, i, dir)} onHide={() => hidePost(p)} onDelete={() => delPost(p)}>
            <a className="ad-ib" href={`/admin/blog/${p.id}`} title="Edit" aria-label="Edit"><i className="fa-solid fa-pen" /></a>
            {p.status === 'published' && <a className="ad-ib" href={`/${kind === 'hack' ? 'hackathon' : kind === 'together' ? 'together' : 'blog'}/${p.slug}`} target="_blank" title="View" aria-label="View"><i className="fa-solid fa-arrow-up-right-from-square" /></a>}
          </Actions>
        </div>
      ))}
    </div>
  )}

  return (
    <div className="ad">
      <aside className="ad-side">
        <a className="brand" href="/">KHANHUET</a>
        <nav>{NAV.map(([k, ic, l, n]) => <button key={k} className={tab === k ? 'cur' : ''} onClick={() => { setTab(k); setQ('') }}><i className={ic} /><span>{l}</span>{n !== undefined && <em>{n}</em>}</button>)}</nav>
        <div className="ad-me"><img src={defaultPhotos?.[0]} alt="" /><div><b>Khanh Nguyen</b><small>Owner · admin</small></div></div>
        <div className="ad-side-ft">
          <a className="ad-link" href="/" target="_blank"><i className="fa-solid fa-arrow-up-right-from-square" /> View site</a>
          <form action="/api/logout" method="post"><button className="ad-link"><i className="fa-solid fa-arrow-right-from-bracket" /> Sign out</button></form>
        </div>
      </aside>

      <nav className="ad-mtabs" aria-label="Admin sections">
        {[['home', 'fa-solid fa-gauge', 'Home'], ['travel', 'fa-solid fa-earth-asia', 'Travel'], ['x', 'fa-brands fa-x-twitter', 'X posts'], ['blog', 'fa-solid fa-pen-nib', 'Blog']].map(([k, ic, l]) => <button key={k} className={tab === k ? 'cur' : ''} onClick={() => { setTab(k); setQ(''); setMore(false); window.scrollTo(0, 0) }}><i className={ic} /><span>{l}</span></button>)}
        <button className={more || !['home', 'travel', 'x', 'blog'].includes(tab) ? 'cur' : ''} onClick={() => setMore(!more)}><i className="fa-solid fa-ellipsis" /><span>More</span></button>
      </nav>
      {more && <div className="ad-sheet-bg" onClick={() => setMore(false)}><div className="ad-sheet" onClick={(e) => e.stopPropagation()}>
        <i className="ad-grab" />
        {NAV.filter(([k]) => !['home', 'travel', 'x', 'blog'].includes(k)).map(([k, ic, l, n]) => <button key={k} className={tab === k ? 'cur' : ''} onClick={() => { setTab(k); setQ(''); setMore(false); window.scrollTo(0, 0) }}><i className={ic} /><span>{l}</span>{n !== undefined && <em>{n}</em>}</button>)}
        <a href="/"><i className="fa-solid fa-house" /><span>View site</span></a>
        <form action="/api/logout" method="post"><button><i className="fa-solid fa-arrow-right-from-bracket" /><span>Sign out</span></button></form>
      </div></div>}

      <section className="ad-body">
        <div className="ad-top">
          <div className="ad-crumb"><span>Admin</span><i className="fa-solid fa-chevron-right" /><b>{NAV.find((n) => n[0] === tab)?.[2]}</b></div>
          {['x', 'blog', 'together', 'hack'].includes(tab) && <label className="ad-search"><i className="fa-solid fa-magnifying-glass" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" /></label>}
          {['home', 'blog', 'together', 'hack'].includes(tab) && <div className="ad-new">
            <a className="btn pri" href={tab === 'hack' ? '/admin/blog/new?cat=hackathon' : tab === 'together' ? '/admin/blog/new?cat=together' : '/admin/blog/new'}><i className="fa-solid fa-plus" /> New {tab === 'hack' ? 'hackathon' : tab === 'together' ? 'entry' : 'post'}</a>
          </div>}
        </div>
        {(!dbReady || !blobReady) && <div className="ad-warn">{!dbReady && <p><i className="fa-solid fa-triangle-exclamation" /> Database is not connected.</p>}{!blobReady && <p><i className="fa-solid fa-triangle-exclamation" /> Image uploads are off (no Blob store).</p>}</div>}
        {msg[0] && <div className={'ad-toast ' + msg[1]} role="status">{msg[0]}</div>}

        {tab === 'home' && (
          <>
            <div className="ad-hd"><div><h1>Hi Khanh 👋</h1><p>Everything on khanhuet.work, in one place.</p></div></div>
            <div className="ad-quick">
              <a href="/admin/blog/new"><i className="fa-solid fa-pen-nib" /><b>New blog post</b><span>Write with photos</span></a>
              <a href="/admin/blog/new?cat=hackathon"><i className="fa-solid fa-trophy" /><b>New hackathon post</b><span>Build diary + result</span></a>
              <a href="/admin/blog/new?cat=together"><i className="fa-solid fa-people-group" /><b>New journal entry</b><span>Research, airdrops, trades</span></a>
              <button onClick={() => setTab('x')}><i className="fa-brands fa-x-twitter" /><b>Add an X post</b><span>Paste a link, done</span></button>
              <button onClick={() => setTab('photos')}><i className="fa-regular fa-image" /><b>Home photos</b><span>{photos.length}/5 used</span></button>
            </div>
            <div className="ad-stats">
              {[['Blog posts', blog.length, 'blog'], ['Together', together.length, 'together'], ['Hackathons', hacks.length, 'hack'], ['X posts', xs.length, 'x'], ['Messages', messages.length, 'inbox'], ['Subscribers', subs.length, 'subs']].map(([l, n, k]) => <button key={l} onClick={() => setTab(k)}><b>{n}</b><span>{l}</span></button>)}
            </div>
            {messages[0] && <div className="ad-card"><div className="ad-card-hd"><b>Latest message</b><button className="ad-link" onClick={() => setTab('inbox')}>All messages →</button></div><p className="ad-msg"><b>{messages[0].name}</b> · {messages[0].contact}<br />{messages[0].body}</p></div>}
          </>
        )}

        {tab === 'photos' && (
          <>
            <div className="ad-hd"><div><h1>Home photos</h1><p>Up to 5. They change every 5 seconds, in this order. Cropped to 4:5 automatically.</p></div></div>
            <div className="ad-photos">
              {(photos.length ? photos : defaultPhotos.map((u, i) => ({ id: 'd' + i, url: u, builtin: true }))).map((p, i) => (
                <div key={p.id} className="ad-ph">
                  <img src={p.url} alt={`Photo ${i + 1}`} style={{ opacity: p.builtin ? 0.55 : 1 }} />
                  {p.builtin ? <small>Built-in · shown until you add one</small> : (
                    <div className="ad-act">
                      <button className="ad-ib" onClick={() => movePhoto(i, -1)} disabled={busy || i === 0} aria-label="Move left"><i className="fa-solid fa-arrow-left" /></button>
                      <button className="ad-ib" onClick={() => movePhoto(i, 1)} disabled={busy || i === photos.length - 1} aria-label="Move right"><i className="fa-solid fa-arrow-right" /></button>
                      <button className="ad-ib danger" onClick={() => delPhoto(p.id)} disabled={busy} aria-label="Delete"><i className="fa-regular fa-trash-can" /></button>
                    </div>
                  )}
                </div>
              ))}
              {photos.length < 5 && (
                <label className="ad-drop">
                  <input type="file" accept="image/*" onChange={(e) => { e.target.files[0] && addPhoto(e.target.files[0]); e.target.value = '' }} />
                  <i className="fa-solid fa-plus" /><span>{busy ? 'Uploading…' : 'Add photo'}</span>
                </label>
              )}
            </div>
          </>
        )}

        {tab === 'x' && (
          <>
            <div className="ad-hd"><div><h1>Latest on X</h1><p>The home page shows 4 posts: pinned ones first, then the newest. Tick boxes to pin, hide or delete many at once.</p></div></div>
            <form className="ad-add" onSubmit={addX}>
              <i className="fa-brands fa-x-twitter" />
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste a post link: https://x.com/0xKevin42069/status/…" required />
              <button className="btn pri" disabled={busy}>{busy ? 'Reading X…' : 'Add post'}</button>
            </form>
            <p className="note">Text, date and picture are filled in from X automatically.</p>
            <div className="ad-list">
              <BulkBar s={xsel} ids={xs.filter((p) => hit(p.text)).map((p) => p.id)} actions={[
                ['fa-solid fa-thumbtack', 'Pin', (ids) => bulkX(ids, { pinned: true }, 'Pinned: shown first on the home page')],
                ['fa-solid fa-thumbtack-slash', 'Unpin', (ids) => bulkX(ids, { pinned: false }, 'Unpinned')],
                ['fa-regular fa-eye', 'Show', (ids) => bulkX(ids, { hidden: false }, 'Shown')],
                ['fa-regular fa-eye-slash', 'Hide', (ids) => bulkX(ids, { hidden: true }, 'Hidden')],
                ['fa-regular fa-trash-can', 'Delete', bulkDelX, true],
              ]} />
              {xs.map((p, i) => hit(p.text) && (
                <div key={p.id} className={'ad-row' + (p.hidden ? ' is-hidden' : '') + (xsel.has(p.id) ? ' is-sel' : '')}>
                  <Check s={xsel} id={p.id} />
                  <div className="ad-th wide">{p.image ? <img src={p.image} alt="" referrerPolicy="no-referrer" /> : <i className="fa-brands fa-x-twitter" />}</div>
                  <div className="ad-main">
                    {editX === p.id
                      ? <textarea defaultValue={p.text} rows={5} autoFocus onBlur={(e) => { setEditX(null); e.target.value !== p.text && saveX(p, { text: e.target.value }) }} />
                      : <p className="ad-txt" onClick={() => setEditX(p.id)} title="Click to edit">{p.text || <em>No text</em>}</p>}
                    <div className="ad-meta">
                      {onHome[i] && <span className="ad-pill ok">On home</span>}
                      {p.pinned && <span className="ad-pill pin"><i className="fa-solid fa-thumbtack" /> Pinned</span>}
                      {p.hidden && <span className="ad-pill hid">Hidden</span>}
                      <span>{p.posted}</span><a href={p.url} target="_blank" rel="noopener">Open on X ↗</a>
                    </div>
                  </div>
                  <Actions i={i} n={xs.length} hidden={p.hidden} pinned={p.pinned} onPin={() => pinX(p)} onMove={(dir) => moveX(i, dir)} onHide={() => hideX(p)} onDelete={() => delX(p)}>
                    <button className="ad-ib" onClick={() => refetchX(p)} title="Read again from X" aria-label="Refresh from X"><i className="fa-solid fa-rotate" /></button>
                    <label className="ad-ib" title="Change picture" aria-label="Change picture"><i className="fa-regular fa-image" /><input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && picX(p, e.target.files[0])} /></label>
                  </Actions>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'travel' && <TravelAdmin initial={trips} run={run} busy={busy} />}
        {tab === 'projects' && <ProjectsAdmin initial={projects} run={run} />}
        {tab === 'journey' && <JourneyAdmin steps={journey} initial={journeyPhotos} run={run} />}

        {tab === 'blog' && (
          <>
            <div className="ad-hd"><div><h1>Blog</h1><p>Pinned posts come first on /blog, then your order. Tick boxes to publish, pin or hide many posts at once.</p></div><a className="btn pri" href="/admin/blog/new"><i className="fa-solid fa-plus" /> New post</a></div>
            <PostList list={blog} kind="blog" />
          </>
        )}

        {tab === 'together' && (
          <>
            <div className="ad-hd"><div><h1>Together</h1><p>Your crypto journal on /together: Research, Tools, Airdrop, Trading, Market, Journal.</p></div><a className="btn pri" href="/admin/blog/new?cat=together"><i className="fa-solid fa-plus" /> New journal entry</a></div>
            <PostList list={together} kind="together" />
          </>
        )}

        {tab === 'hack' && (
          <>
            <div className="ad-hd"><div><h1>Hackathons</h1><p>Pinned posts come first. The home page shows the first 4 visible. Tick boxes to publish many at once.</p></div><a className="btn pri" href="/admin/blog/new?cat=hackathon"><i className="fa-solid fa-plus" /> New hackathon post</a></div>
            <PostList list={hacks} kind="hack" />
          </>
        )}

        {tab === 'inbox' && (
          <>
            <div className="ad-hd"><div><h1>Messages</h1><p>From the contact and work-with-me forms.</p></div></div>
            <div className="ad-list">
              {messages.length === 0 && <div className="ad-empty"><i className="fa-regular fa-envelope" /><p>No messages yet.</p></div>}
              {messages.map((m) => (
                <div key={m.id} className="ad-row" style={{ alignItems: 'flex-start' }}>
                  <div className="ad-main"><div className="ad-meta"><span className="ad-pill">{m.kind}</span><b style={{ color: 'var(--ink)' }}>{m.name}</b><span>{m.contact}</span><span>{d(m.created_at)}</span></div><p className="ad-body-txt">{m.body}</p></div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'subs' && (
          <>
            <div className="ad-hd"><div><h1>Subscribers</h1><p>{subs.length} people get the builder log.</p></div><button className="btn" onClick={() => { navigator.clipboard.writeText(subs.map((s) => s.email).join('\n')); flash('Emails copied') }}><i className="fa-regular fa-copy" /> Copy all emails</button></div>
            <div className="ad-list">{subs.map((s) => <div key={s.email} className="ad-row"><div className="ad-main"><b>{s.email}</b></div><span className="ad-meta">{d(s.created_at)}</span></div>)}</div>
          </>
        )}
      </section>
    </div>
  )
}
