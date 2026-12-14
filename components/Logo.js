import { logos } from '@/content/logos'

// Project logo in a black box: built-in SVG by name, or an uploaded image (src), or the first letter.
export default function Logo({ name, src, label, size, radius, className = 'logo' }) {
  const style = size ? { width: size, height: size, borderRadius: radius } : undefined
  if (src) return <div className={className + ' limg'} style={style}><img src={src} alt="" /></div>
  if (logos[name]) return <div className={className} style={style} dangerouslySetInnerHTML={{ __html: logos[name] }} />
  return <div className={className + ' ltxt'} style={style}><span>{(label || name || '?').slice(0, 1).toUpperCase()}</span></div>
}
