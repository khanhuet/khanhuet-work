import { site, projects, press } from '@/content/site'
import Logo from '@/components/Logo'
import { CopyButton } from '@/components/Widgets'

export const metadata = { title: 'Press kit', description: 'Logos, photos and bios of Khanh (KHANHUET) and his projects.' }

export default function Press() {
  return (
    <div className="wrap">
      <div className="bl-top">
        <div><span className="chip">khanhuet.work/press</span><h1 style={{ marginTop: 14 }}>Press kit.</h1><p className="sub" style={{ margin: '10px 0 0' }}>Logos, photos and bios for partners, media and KOLs. Free to use when writing about Khanh or his projects.</p></div>
      </div>
      <div className="pk">
        <div className="card rv"><img src={site.portraits[0]} alt={`${site.name} portrait`} style={{ width: '100%', aspectRatio: '4/5', objectFit: 'cover', borderRadius: 12 }} /><b>Portrait</b><a className="btn" href={site.portraits[0]} download><i className="fa-solid fa-download" /> Download</a></div>
        <div className="card rv">
          <b>Short bio</b><p style={{ color: '#C9D0D9', margin: 0 }}>{press.short}</p><CopyButton text={press.short} label="Copy" done="Bio copied" className="btn" />
          <b style={{ marginTop: 10 }}>Long bio</b><p style={{ color: '#C9D0D9', margin: 0 }}>{press.long}</p><CopyButton text={press.long} label="Copy" done="Bio copied" className="btn" />
        </div>
        <div className="card rv">
          <b>Name &amp; handles</b><div className="chips"><span className="chip">KHANHUET</span><span className="chip">{site.handle}</span><span className="chip">khanhuet.work</span></div>
          <b style={{ marginTop: 8 }}>Brand colours</b><div className="chips"><span className="chip" style={{ borderColor: '#C6FF3D', color: '#C6FF3D' }}>#C6FF3D</span><span className="chip">#0A0C0F</span><span className="chip">#F2F4F7</span></div>
          <b style={{ marginTop: 8 }}>Fonts</b><div className="chips"><span className="chip">Silkscreen</span><span className="chip">Space Grotesk</span><span className="chip">Inter</span></div>
        </div>
        {projects.map((p) => (
          <div key={p.slug} className="card rv"><Logo name={p.logo} className="lg" /><b>{p.name} logo</b><a className="btn" href={`/brand/${p.logo}.svg`} download><i className="fa-solid fa-download" /> SVG</a></div>
        ))}
      </div>
    </div>
  )
}
