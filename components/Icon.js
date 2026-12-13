import { brandSvgs } from '@/content/logos'

// Font Awesome class ("fa-brands fa-x-twitter") or "svg:binance"
export default function Icon({ icon, className = 'si' }) {
  if (icon.startsWith('svg:')) return <span className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: brandSvgs[icon.slice(4)] }} />
  return <span className={className} aria-hidden="true"><i className={icon} /></span>
}
