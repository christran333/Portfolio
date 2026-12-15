import { useEffect, useRef, useState, type FormEvent } from 'react'
import { profile } from '../data'

// A passcode screen for case studies that aren't public yet (`locked: true` in caseStudies.ts). This keeps casual
// visitors out, not a determined one: the site is static, so the page's content still ships to the browser.
// The code itself is only here as its SHA-256. Once it's entered, this browser stays unlocked.
const HASH = '318aee3fed8c9d040d35a7fc1fa776fb31303833aa2de885354ddf3d44d8fb69'
const KEY = 'cs-unlocked'

export const isUnlocked = () => { try { return localStorage.getItem(KEY) === HASH } catch { return false } }

async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}

export default function Lock({ title, onOpen }: { title: string; onOpen: () => void }) {
  const [code, setCode] = useState('')
  const [wrong, setWrong] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { input.current?.focus({ preventScroll: true }) }, [])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!code) return
    if (await sha256(code.trim()) === HASH) {
      try { localStorage.setItem(KEY, HASH) } catch { /* private mode: unlocked for this visit only */ }
      onOpen()
    } else {
      setWrong(true)
      setCode('')
      input.current?.focus()
    }
  }

  return (
    <section className="lock">
      <form className="lock-box" onSubmit={submit}>
        <h1 className="lock-title">{title} is private for now</h1>
        <p className="lock-text">It covers work that hasn't launched yet. Enter the passcode to read it.</p>
        <div className={`lock-row${wrong ? ' is-wrong' : ''}`} onAnimationEnd={() => setWrong(false)}>
          <input
            ref={input}
            className="lock-input"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={12}
            placeholder="Passcode"
            aria-label="Passcode"
            aria-invalid={wrong || undefined}
            value={code}
            onChange={e => setCode(e.target.value)}
          />
          <button className="lock-go" type="submit">Open</button>
        </div>
        <p className="lock-note" role="status">
          {wrong ? "That's not it. Try again." : <>Need it? <a className="underline" href={`mailto:${profile.email}`}>Email me</a> and I'll send it over.</>}
        </p>
      </form>
    </section>
  )
}
