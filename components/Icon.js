import { brandSvgs } from '@/content/logos'

// Font Awesome class ("fa-brands fa-x-twitter") or "svg:binance"
export default function Icon({ icon, className = 'si' }) {
  if (icon.startsWith('svg:')) return <span className={className} dangerouslySetInnerHTML={{ __html: brandSvgs[icon.slice(4)] }} />
  return <i className={icon} aria-hidden="true" />
}
