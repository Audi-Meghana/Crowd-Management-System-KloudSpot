import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AlertIcon, EyeIcon, EyeOffIcon, Logo } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/context/useAuth'
import { ApiError } from '@/lib/http'
import s from './login.module.css'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const DOTS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  top: `${(i * 53 + 11) % 100}%`,
  delay: `${(i * 0.7) % 6}s`,
}))

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [touched, setTouched] = useState({ email: false, password: false })
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    document.title = 'Sign in · Crowd Management System'
    emailRef.current?.focus()
  }, [])

  if (isAuthenticated) return <Navigate to={from} replace />

  const emailErr = !email.trim() ? 'Login ID is required' : !EMAIL_RE.test(email.trim()) ? 'Enter a valid email address' : null
  const passErr = !password ? 'Password is required' : null

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched({ email: true, password: true })
    if (emailErr || passErr) return
    setError(null)
    setSubmitting(true)
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? 'Invalid email or password. Please try again.'
          : err instanceof Error
            ? err.message
            : 'Unable to sign in. Please try again.',
      )
      setSubmitting(false)
    }
  }

  return (
    <div className={s.page}>
      <div className={s.dots} aria-hidden>
        {DOTS.map((d, i) => (
          <span key={i} className={s.dot} style={{ left: d.left, top: d.top, animationDelay: d.delay }} />
        ))}
      </div>

      <div className={s.hero}>
        <h1 className={s.heroTitle}>
          Welcome to the
          <br />
          Crowd Management System
        </h1>
        <p className={s.heroText}>Live occupancy, footfall, dwell time and visitor demographics for every site, in one place.</p>
        <div className={s.heroStats}>
          <div className={s.heroStat}>
            <strong>Real-time</strong>
            <span>Socket-driven live updates</span>
          </div>
          <div className={s.heroStat}>
            <strong>Multi-site</strong>
            <span>Timezone-aware analytics</span>
          </div>
        </div>
      </div>

      <div className={s.card}>
        <div className={s.cardHead}>
          <Logo />
        </div>
        <form className={s.form} onSubmit={onSubmit} noValidate>
          <h2 className={s.formTitle}>Sign in</h2>
          <p className={s.formSub}>Use your tenant credentials to continue.</p>

          {error && (
            <div className={s.alert} role="alert">
              <AlertIcon size={16} style={{ flex: 'none', marginTop: 2 }} />
              {error}
            </div>
          )}

          <div className={s.field}>
            <label className={s.label} htmlFor="email">
              Log In <sup>*</sup>
            </label>
            <input
              ref={emailRef}
              id="email"
              type="email"
              autoComplete="username"
              inputMode="email"
              className={`${s.input} ${touched.email && emailErr ? s.invalid : ''}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              aria-invalid={touched.email && !!emailErr}
              aria-describedby={touched.email && emailErr ? 'email-err' : undefined}
              placeholder="you@company.com"
            />
            {touched.email && emailErr && (
              <span id="email-err" className={s.fieldError}>
                {emailErr}
              </span>
            )}
          </div>

          <div className={s.field}>
            <label className={s.label} htmlFor="password">
              Password <sup>*</sup>
            </label>
            <div className={s.inputWrap}>
              <input
                id="password"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                className={`${s.input} ${s.inputWithIcon} ${touched.password && passErr ? s.invalid : ''}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                aria-invalid={touched.password && !!passErr}
                aria-describedby={touched.password && passErr ? 'pass-err' : undefined}
                placeholder="••••••••"
              />
              <button type="button" className={s.eye} onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
                {show ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>
            {touched.password && passErr && (
              <span id="pass-err" className={s.fieldError}>
                {passErr}
              </span>
            )}
          </div>

          <Button type="submit" className={s.submit} loading={submitting}>
            {submitting ? 'Signing in…' : 'Login'}
          </Button>
        </form>
      </div>
    </div>
  )
}
