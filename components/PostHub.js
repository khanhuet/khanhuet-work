// Shared layout for /blog, /together: "Latest" (4 cards) then one section per category.
export function PostCard({ p, base, icon }) {
  return (
    <a className="card pcard" href={`${base}/${p.slug}`}>
      <div className="pc-cv">{p.cover ? <img src={p.cover} alt="" loading="lazy" /> : <span className="pc-ph"><i className={icon || 'fa-solid fa-pen-nib'} /></span>}<span className="pc-tag"><i className={icon || 'fa-solid fa-tag'} /> {p.category}</span></div>
      <div className="pc-b">
        <b>{p.title}</b>
        {p.excerpt && <p>{p.excerpt}</p>}
        <span className="pc-f"><span>{p.date}</span><span>{p.mins} min read</span></span>
      </div>
    </a>
  )
}

export default function PostHub({ posts, cats, base, empty }) {
  const icon = Object.fromEntries(cats.map(([n, i]) => [n, i]))
  const groups = cats.map(([n, i, d]) => ({ n, i, d, list: posts.filter((p) => p.category === n) })).filter((g) => g.list.length)
  if (!posts.length) return empty
  return (
    <>
      <nav className="ph-jump" aria-label="Sections">
        <a href="#latest-posts"><i className="fa-solid fa-bolt" /> Latest</a>
        {groups.map((g) => <a key={g.n} href={`#cat-${g.n.toLowerCase().replace(/\s+/g, '-')}`}><i className={g.i} /> {g.n} <em>{g.list.length}</em></a>)}
      </nav>
      <section id="latest-posts" className="ph-sec">
        <div className="ph-hd"><h2><i className="fa-solid fa-bolt" /> Latest</h2></div>
        <div className="pgrid4">{posts.slice(0, 4).map((p) => <PostCard key={p.slug} p={p} base={base} icon={icon[p.category]} />)}</div>
      </section>
      {groups.map((g) => (
        <section key={g.n} id={`cat-${g.n.toLowerCase().replace(/\s+/g, '-')}`} className="ph-sec">
          <div className="ph-hd"><h2><i className={g.i} /> {g.n}</h2>{g.d && <p>{g.d}</p>}</div>
          <div className="pgrid4">{g.list.map((p) => <PostCard key={p.slug} p={p} base={base} icon={g.i} />)}</div>
        </section>
      ))}
    </>
  )
}
