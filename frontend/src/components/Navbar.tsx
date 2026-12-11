
import { useState } from 'react'
import {
  Ticket,
  Menu,
  X,
  LogOut,
  UserCircle,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    setMobileMenuOpen(false)
    navigate('/')
  }

  const closeMenu = () => setMobileMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[68px] max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-ink no-underline"
        >
          <span className="grid h-10 w-10 -rotate-6 place-items-center rounded-xl bg-brand-600 text-white shadow-[0_6px_14px_-4px_rgba(43,58,240,0.6)]">
            <Ticket size={22} />
          </span>
          <span>
            Event<span className="text-brand-600">ly</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          <Link to="/" className="rounded-full px-4 py-2 text-[15px] font-semibold text-slate-600 no-underline transition hover:bg-slate-100 hover:text-ink">
            Home
          </Link>

          <a href="/#events" className="rounded-full px-4 py-2 text-[15px] font-semibold text-slate-600 no-underline transition hover:bg-slate-100 hover:text-ink">
            Explore Events
          </a>

          {isAuthenticated && (
            <Link to="/my-bookings" className="rounded-full px-4 py-2 text-[15px] font-semibold text-slate-600 no-underline transition hover:bg-slate-100 hover:text-ink">
              My Bookings
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link to="/admin" className="rounded-full bg-brand-50 px-4 py-2 text-[15px] font-semibold text-brand-700 no-underline transition hover:bg-brand-100">
              Admin Dashboard
            </Link>
          )}

          <Link to="/about" className="rounded-full px-4 py-2 text-[15px] font-semibold text-slate-600 no-underline transition hover:bg-slate-100 hover:text-ink">
            About
          </Link>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <>
              <span className="flex items-center gap-2 rounded-full bg-slate-100 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-ink">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-sun font-display text-sm font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
                {user?.name}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-ink hover:text-ink"
              >
                <LogOut size={16} />
                Log Out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="rounded-full px-5 py-2.5 text-[15px] font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Log In
              </button>

              <button
                type="button"
                onClick={() => navigate('/register')}
                className="rounded-full bg-ink px-6 py-2.5 text-[15px] font-semibold text-white transition hover:bg-brand-600"
              >
                Sign Up
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={mobileMenuOpen}
          className="rounded-full p-2.5 text-ink transition hover:bg-slate-100 lg:hidden"
        >
          {mobileMenuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="absolute left-0 top-full w-full border-t border-line bg-white px-5 py-4 shadow-[0_24px_40px_-20px_rgba(15,18,38,0.3)] lg:hidden">
          <nav className="flex flex-col gap-1">

            <Link
              to="/"
              onClick={closeMenu}
              className="rounded-xl px-4 py-3.5 text-base font-semibold text-slate-700 no-underline hover:bg-brand-50"
            >
              Home
            </Link>

            <a
              href="/#events"
              onClick={closeMenu}
              className="rounded-xl px-4 py-3.5 text-base font-semibold text-slate-700 no-underline hover:bg-brand-50"
            >
              Explore Events
            </a>

            {isAuthenticated && (
              <Link
                to="/my-bookings"
                onClick={closeMenu}
                className="rounded-xl px-4 py-3.5 text-base font-semibold text-slate-700 no-underline hover:bg-brand-50"
              >
                My Bookings
              </Link>
            )}

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={closeMenu}
                className="rounded-xl bg-brand-50 px-4 py-3.5 text-base font-semibold text-brand-700 no-underline"
              >
                Admin Dashboard
              </Link>
            )}

            <a
              href="/#about"
              onClick={closeMenu}
              className="rounded-xl px-4 py-3.5 text-base font-semibold text-slate-700 no-underline hover:bg-brand-50"
            >
              About
            </a>
          </nav>

          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4">

            {isAuthenticated ? (
              <>
                <span className="flex items-center gap-2 px-2 py-2 font-semibold text-slate-700">
                  <UserCircle size={20} />
                  {user?.name}
                </span>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-line px-4 py-3.5 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <LogOut size={17} />
                  Log Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu()
                    navigate('/login')
                  }}
                  className="w-full rounded-full border border-line px-4 py-3.5 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Log In
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeMenu()
                    navigate('/register')
                  }}
                  className="w-full rounded-full bg-ink px-4 py-3.5 font-semibold text-white hover:bg-brand-600"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
