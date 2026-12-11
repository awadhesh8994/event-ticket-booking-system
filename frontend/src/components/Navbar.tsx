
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
    <header className="relative z-50 w-full border-b border-gray-100 bg-white shadow-sm">
      <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2 text-xl font-extrabold text-gray-900 no-underline sm:text-2xl"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-600 text-white">
            <Ticket size={23} />
          </span>
          <span>
            Event<span className="text-violet-600">ly</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 lg:flex">
          <Link to="/" className="font-semibold text-gray-600 hover:text-violet-600">
            Home
          </Link>

          <a href="/#events" className="font-semibold text-gray-600 hover:text-violet-600">
            Explore Events
          </a>

          {isAuthenticated && (
            <Link to="/my-bookings" className="font-semibold text-gray-600 hover:text-violet-600">
              My Bookings
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link to="/admin" className="font-semibold text-violet-600 hover:text-violet-800">
              Admin Dashboard
            </Link>
          )}

          <a href="/#about" className="font-semibold text-gray-600 hover:text-violet-600">
            About
          </a>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <>
              <span className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <UserCircle size={19} />
                {user?.name}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 font-semibold text-gray-700 hover:bg-gray-50"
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
                className="rounded-lg border border-gray-200 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Log In
              </button>

              <button
                type="button"
                onClick={() => navigate('/register')}
                className="rounded-lg bg-violet-600 px-5 py-2.5 font-semibold text-white hover:bg-violet-700"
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
          className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:hidden"
        >
          {mobileMenuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="absolute left-0 top-full w-full border-t border-gray-100 bg-white px-5 py-4 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1">

            <Link
              to="/"
              onClick={closeMenu}
              className="rounded-lg px-3 py-3 font-semibold text-gray-700 hover:bg-violet-50"
            >
              Home
            </Link>

            <a
              href="/#events"
              onClick={closeMenu}
              className="rounded-lg px-3 py-3 font-semibold text-gray-700 hover:bg-violet-50"
            >
              Explore Events
            </a>

            {isAuthenticated && (
              <Link
                to="/my-bookings"
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 font-semibold text-gray-700 hover:bg-violet-50"
              >
                My Bookings
              </Link>
            )}

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 font-semibold text-violet-600 hover:bg-violet-50"
              >
                Admin Dashboard
              </Link>
            )}

            <a
              href="/#about"
              onClick={closeMenu}
              className="rounded-lg px-3 py-3 font-semibold text-gray-700 hover:bg-violet-50"
            >
              About
            </a>
          </nav>

          <div className="mt-4 flex flex-col gap-3 border-t border-gray-100 pt-4">

            {isAuthenticated ? (
              <>
                <span className="flex items-center gap-2 px-2 py-2 font-semibold text-gray-700">
                  <UserCircle size={20} />
                  {user?.name}
                </span>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-3 font-semibold text-gray-700 hover:bg-gray-50"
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
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Log In
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeMenu()
                    navigate('/register')
                  }}
                  className="w-full rounded-lg bg-violet-600 px-4 py-3 font-semibold text-white hover:bg-violet-700"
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
