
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
    <header className="navbar">
      <Link to="/" className="brand" onClick={closeMenu}>
        <span className="brand-icon">
          <Ticket size={23} />
        </span>
        <span>
          Event<span className="brand-highlight">ly</span>
        </span>
      </Link>

      <button
        type="button"
        className="mobile-menu-button"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle navigation"
      >
        {mobileMenuOpen ? <X /> : <Menu />}
      </button>

      <nav className={`nav-links ${mobileMenuOpen ? 'nav-open' : ''}`}>
        <Link to="/" onClick={closeMenu}>
          Home
        </Link>

        <a href="/#events" onClick={closeMenu}>
          Explore Events
        </a>

        {isAuthenticated && (
          <Link to="/my-bookings" onClick={closeMenu}>
            My Bookings
          </Link>
        )}

        {user?.role === 'admin' && (
          <Link to="/admin" onClick={closeMenu}>
            Admin Dashboard
          </Link>
        )}

        <a href="/#about" onClick={closeMenu}>
          About
        </a>
      </nav>

      <div className="nav-actions">
        {isAuthenticated ? (
          <>
            <span className="flex items-center gap-2 text-sm font-semibold">
              <UserCircle size={19} />
              {user?.name}
            </span>

            <button
              type="button"
              className="login-button"
              onClick={handleLogout}
            >
              <LogOut size={16} />
              Log Out
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="login-button"
              onClick={() => navigate('/login')}
            >
              Log In
            </button>

            <button
              type="button"
              className="signup-button"
              onClick={() => navigate('/register')}
            >
              Sign Up
            </button>
          </>
        )}
      </div>
    </header>
  )
}
