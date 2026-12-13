'use client'
import { useState } from 'react'

export default function LoginForm() {
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setErr('')
    const password = new FormData(e.target).get('password')
    const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) })
    if (r.ok) location.href = '/admin'
    else { setErr((await r.json().catch(() => ({}))).error || 'Wrong password'); setBusy(false) }
  }
  return (
    <form className="login" onSubmit={submit}>
      <div className="lg-top">
        <img src="/icon-192.png" alt="" width="56" height="56" className="lg-ic" />
        <span className="lg-chip"><i className="fa-solid fa-lock" /> Admin area</span>
      </div>
      <h1>Welcome back.</h1>
      <p className="lg-sub">Sign in to write posts, add hackathons and manage the home page.</p>
      <label className="lg-lbl" htmlFor="pw">Password</label>
      <div className={'lg-field' + (err ? ' bad' : '')}>
        <i className="fa-solid fa-key" />
        <input id="pw" name="password" type={show ? 'text' : 'password'} required minLength={8} autoComplete="current-password" autoFocus placeholder="Your admin password" onChange={() => err && setErr('')} />
        <button type="button" className="lg-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}><i className={'fa-regular ' + (show ? 'fa-eye-slash' : 'fa-eye')} /></button>
      </div>
      {err && <p className="lg-err" role="alert"><i className="fa-solid fa-circle-exclamation" /> {err}</p>}
      <button className="btn pri lg-btn" disabled={busy}>{busy ? <><i className="fa-solid fa-spinner fa-spin" /> Signing in…</> : <>Sign in <i className="fa-solid fa-arrow-right" /></>}</button>
      <div className="lg-foot"><a href="/"><i className="fa-solid fa-arrow-left" /> Back to site</a><span><i className="fa-solid fa-shield-halved" /> Secure session · 14 days</span></div>
    </form>
  )
}
