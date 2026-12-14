import { site } from '@/content/site'

// Shared wide layout for Blog, Together and Hackathon posts:
// title + cover side by side, then a sticky side column (contents + share) next to the text.
export default function ArticleShell({ back, meta, title, lede, cover, toc = [], shareText, shareUrl, shareNote, children }) {
  const share = `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`
  return (
    <article className="art2 wrap">
      <a className="back" href={back[0]}><i className="fa-solid fa-arrow-left" /> {back[1]}</a>
      <header className={'a2-hd' + (cover ? '' : ' nocover')}>
        <div className="a2-tt">
          <div className="bmeta">{meta}</div>
          <h1>{title}</h1>
          {lede && <p className="lede">{lede}</p>}
          <div className="a2-by">
            <img src={site.portraits[0]} alt="" />
            <div><b>{site.displayName || site.name}</b><small>{site.handle}</small></div>
          </div>
        </div>
        {cover && <div className="a2-cv">{cover}</div>}
      </header>
      <div className="a2-body">
        <aside className="a2-side">
          {toc.length > 1 && <nav className="toc" aria-label="In this post"><b>In this post</b>{toc.map((t, i) => <a key={i} href={`#section-${i + 1}`}><span>{String(i + 1).padStart(2, '0')}</span>{t}</a>)}</nav>}
          <div className="a2-share">
            <span>{shareNote}</span>
            <a className="btn pri" href={share} target="_blank" rel="noopener"><i className="fa-brands fa-x-twitter" /> Share on X</a>
          </div>
        </aside>
        <div className="a2-main">{children}</div>
      </div>
    </article>
  )
}
