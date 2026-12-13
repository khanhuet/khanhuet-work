'use client'

// Resize/crop an image in the browser, then upload it. ratio = 16/9 for covers.
export async function uploadImage(file, { ratio = null, maxW = 1600 } = {}) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file) })
  let sx = 0, sy = 0, sw = img.width, sh = img.height
  if (ratio) {
    if (sw / sh > ratio) { sw = sh * ratio; sx = (img.width - sw) / 2 } else { sh = sw / ratio; sy = (img.height - sh) / 2 }
  }
  const w = Math.min(maxW, sw), h = Math.round((w * sh) / sw)
  const c = document.createElement('canvas'); c.width = w; c.height = h
  c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, w, h)
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.82))
  const fd = new FormData(); fd.append('file', new File([blob], 'image.webp', { type: 'image/webp' }))
  const r = await fetch('/api/admin/upload', { method: 'POST', body: fd })
  const j = await r.json()
  if (!r.ok) throw new Error(j.error || 'Upload failed')
  return j.url
}
