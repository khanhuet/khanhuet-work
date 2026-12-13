'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

// Snaps the footer's lines onto the 56px background grid so they never
// draw a second line next to a grid line.
const G = 56
export default function FooterGrid() {
  const path = usePathname()
  useEffect(() => {
    const ft = document.getElementById('ft')
    if (!ft) return
    const top = ft.querySelector('.ft-top'), bot = ft.querySelector('.ft-bot')
    const snap = () => {
      ft.style.marginTop = ''
      top.style.minHeight = ''; bot.style.minHeight = ''
      const y = ft.getBoundingClientRect().top + scrollY
      const off = (G - (Math.round(y) % G)) % G
      ft.style.marginTop = parseFloat(getComputedStyle(ft).marginTop) + off + 'px'
      top.style.minHeight = Math.ceil(top.offsetHeight / G) * G + 'px'
      bot.style.minHeight = Math.ceil(bot.offsetHeight / G) * G + 'px'
    }
    const t = setTimeout(snap, 50)
    const ro = new ResizeObserver(() => requestAnimationFrame(snap))
    ro.observe(document.querySelector('main'))
    addEventListener('resize', snap)
    return () => { clearTimeout(t); ro.disconnect(); removeEventListener('resize', snap) }
  }, [path])
  return null
}
