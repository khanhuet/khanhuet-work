'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { tabIcons } from '@/content/tabIcons'

// Bottom tab bar for phones and the installed app (like Messenger / Telegram)
const TABS = [
  ['home', 'Home', 'fa-solid fa-house', '/'],
  ['projects', 'Projects', 'fa-solid fa-cube', '/#projects'],
  ['travel', 'Travel', 'fa-solid fa-earth-asia', '/travel'],
  ['blog', 'Blog', 'fa-solid fa-pen-nib', '/blog'],
  ['contact', 'Contact', 'fa-solid fa-paper-plane', '/#contact'],
]

export default function TabBar() {
  const path = usePathname()
  const [sec, setSec] = useState('home')

  useEffect(() => {
    if (path !== '/') return
    const ids = ['projects', 'travel', 'contact']
    const onScroll = () => {
      let cur = 'home'
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < innerHeight * 0.45) cur = id
      }
      setSec(cur)
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [path])

  const active = path.startsWith('/blog') ? 'blog' : path.startsWith('/travel') ? 'travel' : path === '/' ? sec : projectsPath(path) ? 'projects' : ''

  const tap = (e, id, href) => {
    try { navigator.vibrate?.(8) } catch {}
    if (path === '/' && href.startsWith('/')) {
      e.preventDefault()
      if (id === 'home') scrollTo({ top: 0, behavior: 'smooth' })
      else if (id === 'blog' || id === 'travel') location.href = href
      else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <nav className="tabbar" aria-label="App">
      {TABS.map(([id, label, icon, href]) => (
        <a key={id} href={href} className={active === id ? 'tb-on' : ''} onClick={(e) => tap(e, id, href)} aria-current={active === id ? 'page' : undefined} aria-label={label} title={label}>
          <span className="tb-i" aria-hidden="true" dangerouslySetInnerHTML={{ __html: tabIcons[id][active === id ? 1 : 0] }} />
        </a>
      ))}
    </nav>
  )
}

function projectsPath(p) {
  return ['/dogstarter', '/zerobots', '/dogscreener', '/alpha-radar', '/alpharadar'].includes(p)
}
