'use client'
import { useState } from 'react'

export default function LoginForm() {
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setErr('')
    const password = new FormData(e.target).get('password')
    const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) })
    if (r.ok) location.href = '/admin'
    else { setErr((await r.json()).error || 'Wrong password'); setBusy(false) }
  }
  return (
    <form className="card login" onSubmit={submit}>
      <span className="brand" style={{ fontSize: 18 }}>KHANHUET<i /></span>
      <h1>Admin sign in</h1>
      <p style={{ color: 'var(--mute)', margin: 0 }}>Only Khanh can write posts here.</p>
      <label className="lbl">Password<input name="password" type="password" required autoComplete="current-password" style={{ marginTop: 6 }} /></label>
      <button className="btn pri" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      {err && <p className="err" style={{ margin: 0 }}>{err}</p>}
    </form>
  )
}
