
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LockKeyhole, Mail, Ticket } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const successMessage = location.state?.message as string | undefined

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      navigate('/')
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Login failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-shell">
      <aside className="auth-aside" aria-hidden="true">
        <Link to="/" className="relative z-10 inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-ink no-underline">
          <span className="grid h-10 w-10 -rotate-6 place-items-center rounded-xl bg-brand-600 text-white">
            <Ticket size={22} />
          </span>
          Event<span className="-ml-2.5 text-brand-600">ly</span>
        </Link>

        <div>
          <h2>Back for more live nights.</h2>
          <p>Log in to see what is on, pick your seats and manage every ticket in one place.</p>
        </div>

        <div className="hero-sun" />
        <div className="hero-ticket">
          <div className="ticket-main">
            <div className="ticket-top"><Ticket size={20} /><b>ADMIT ONE</b></div>
            <div className="ticket-title" style={{ fontSize: 32 }}>Your<br />next event</div>
            <div className="ticket-fields">
              <div><small>Gate</small><strong>B</strong></div>
              <div><small>Row</small><strong>12</strong></div>
              <div><small>Seat</small><strong>07</strong></div>
            </div>
          </div>
          <div className="ticket-stub"><div className="ticket-barcode" /></div>
        </div>
      </aside>

      <div className="auth-panel">
      <section className="w-full max-w-md">

        <Link to="/" className="mb-10 inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-ink no-underline lg:hidden">
          <span className="grid h-9 w-9 -rotate-6 place-items-center rounded-xl bg-brand-600 text-white"><Ticket size={19} /></span>
          Event<span className="-ml-2 text-brand-600">ly</span>
        </Link>

        <h1 className="text-[40px] font-bold leading-none tracking-tight text-ink">
          Welcome back
        </h1>

        <p className="mt-3 text-base text-slate-500">
          Log in to discover and book amazing events.
        </p>

        {successMessage && (
          <div className="notice notice-success mt-6 !mb-0" role="status">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="notice notice-error mt-6 !mb-0" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-ink">
              Email address
            </label>

            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="field !py-3.5 !pl-12 !pr-4"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-semibold text-ink">
              Password
            </label>

            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="field !py-3.5 !pl-12 !pr-12"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand-600"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-ink w-full !py-4 text-base"
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>

        </form>

        <p className="mt-7 text-center text-sm text-slate-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-brand-600 underline decoration-brand-200 underline-offset-4 hover:decoration-brand-600">
            Create account
          </Link>
        </p>

        <Link to="/" className="mt-5 block text-center text-sm text-slate-400 hover:text-brand-600">
          ← Back to home
        </Link>

      </section>
      </div>
    </main>
  )
}
