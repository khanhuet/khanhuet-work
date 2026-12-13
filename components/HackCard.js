import Logo from '@/components/Logo'
import { RESULTS } from '@/content/hackathons'

export function ResultBadge({ result }) {
  const r = RESULTS[result] || RESULTS.submitted
  return <span className="hk-res" style={{ '--rc': r.color }}><i className={r.icon} /> {r.label}</span>
}

export default function HackCard({ h, big = false }) {
  return (
    <a className={'card hk rv' + (big ? ' big' : '')} href={`/hackathon/${h.slug}`}>
      <div className="hk-cv">
        {h.cover ? <img src={h.cover} alt="" loading="lazy" /> : <div className="hk-ph">{h.logo ? <Logo name={h.logo} className="hk-logo" /> : <i className="fa-solid fa-code" />}</div>}
        <ResultBadge result={h.result} />
      </div>
      <div className="hk-b">
        <small className="hk-ev">{h.event}</small>
        <b>{h.project}</b>
        {big && h.summary && <p>{h.summary}</p>}
        <span className="hk-f"><span>{h.date}</span><span className="go">Read <i className="fa-solid fa-arrow-right" /></span></span>
      </div>
    </a>
  )
}

export function HackSlot() {
  return (
    <div className="card hk slot rv" aria-hidden="true">
      <div className="hk-cv"><div className="hk-ph"><i className="fa-solid fa-plus" /></div></div>
      <div className="hk-b"><small className="hk-ev">Next hackathon</small><b>Coming soon</b><span className="hk-f"><span>2027</span></span></div>
    </div>
  )
}
