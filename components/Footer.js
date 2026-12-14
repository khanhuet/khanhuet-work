import ThemePicker from '@/components/ThemePicker'
import FooterGrid from '@/components/FooterGrid'
import { site } from '@/content/site'
import { getProjects } from '@/lib/projects'

const COLS = [
  ['Explore', [['About', '/#about'], ['Projects', '/#projects'], ['Hackathons', '/hackathon'], ['Journey', '/#journey'], ['Travel', '/#travel']]],
  ['Read', [['Blog', '/blog'], ['Together', '/together'], ['Crypto', '/crypto'], ['Press kit', '/press'], ['Contact', '/#contact']]],
]
const SOC = [['fa-brands fa-x-twitter', 'X', '/x'], ['fa-brands fa-telegram', 'Telegram', '/tg'], ['fa-brands fa-github', 'GitHub', '/gh'], ['fa-brands fa-youtube', 'YouTube', '/yt'], ['fa-brands fa-linkedin-in', 'LinkedIn', '/in'], ['fa-regular fa-envelope', 'Email', `mailto:${site.email}`]]

export default async function Footer() {
  const projects = await getProjects()
  return (
    <footer className="ft" id="ft">
      <FooterGrid />
      <div className="wrap">
        <div className="ft-top">
          <div className="ft-brand">
            <div className="ft-logo"><a className="brand" href="/">KHANHUET</a><ThemePicker variant="ficon" /></div>
            <p>Web3 builder from Hanoi, Vietnam. Building on BNB Chain and DogeOS with AI as my co-pilot.</p>
            <div className="ft-soc">{SOC.map(([ic, n, u]) => <a key={n} href={u} aria-label={n} title={n} target={u.startsWith('/') ? undefined : '_blank'} rel="noopener"><i className={ic} /></a>)}</div>
          </div>
          {COLS.map(([h, links]) => (
            <nav key={h} className="ft-col" aria-label={h}><b>{h}</b>{links.map(([n, u]) => <a key={n} href={u}>{n}</a>)}</nav>
          ))}
          <nav className="ft-col" aria-label="Projects"><b>Projects</b>{projects.map((p) => <a key={p.slug} href={'/' + p.slug}>{p.name}</a>)}</nav>
        </div>
        <div className="ft-bot">
          <span>© {new Date().getFullYear()} {site.displayName} · KHANHUET</span>
          <span className="ft-hint">Ctrl K to search · ↑↑↓↓←→←→BA</span>
        </div>
      </div>
    </footer>
  )
}
