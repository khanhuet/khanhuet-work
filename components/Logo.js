import { logos } from '@/content/logos'

export default function Logo({ name, size, radius, className = 'logo' }) {
  const style = size ? { width: size, height: size, borderRadius: radius } : undefined
  return <div className={className} style={style} dangerouslySetInnerHTML={{ __html: logos[name] }} />
}
