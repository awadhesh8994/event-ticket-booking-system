
import { useEffect, useState, type FormEvent } from 'react'
import {
  CalendarDays,
  MapPin,
  Search,
  Ticket,
  Music2,
  Palette,
  Trophy,
  Laptop,
  ArrowRight,
  Menu,
  X,
  LogOut,
  UserCircle,
} from 'lucide-react'
import { Link, Route, Routes, useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import MyBookings from './pages/MyBookings'
import api from './services/api'
import './App.css'

interface Event {
  _id: string
  title: string
  description: string
  category: string
  eventCode: string
  date: string
  venue: string
  price: number
  totalSeats: number
  availableSeats: number
}

const categories = [
  { name: 'All Events', icon: Ticket },
  { name: 'Music', icon: Music2 },
  { name: 'Art', icon: Palette },
  { name: 'Sports', icon: Trophy },
  { name: 'Technology', icon: Laptop },
]

function HomePage() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const [events, setEvents] = useState<Event[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Events')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [ticketCounts, setTicketCounts] = useState<Record<string, number>>({})
  const [bookingLoading, setBookingLoading] = useState<string | null>(null)
  const [bookingMessage, setBookingMessage] = useState('')
  const [bookingError, setBookingError] = useState('')

  const fetchEvents = async (
    searchTerm = '',
    selectedCategory = 'All Events'
  ) => {
    try {
      setLoading(true)
      setError('')

      const params: Record<string, string> = {}

      if (searchTerm.trim()) {
        params.search = searchTerm.trim()
      }

      if (selectedCategory !== 'All Events') {
        params.category = selectedCategory
      }

      const response = await api.get('/events', { params })

      const upcomingEvents = (response.data.events ?? []).filter(
        (event: Event) => new Date(event.date) > new Date()
      )

      setEvents(upcomingEvents)
    } catch {
      setError(
        'Unable to load events. Please check that the backend server is running.'
      )
      setEvents([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    fetchEvents(search, category)
  }

  const handleCategoryChange = (selectedCategory: string) => {
    setCategory(selectedCategory)
    fetchEvents(search, selectedCategory)
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleBooking = async (event: Event) => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    const ticketCount = ticketCounts[event._id] || 1

    if (
      !Number.isInteger(ticketCount) ||
      ticketCount < 1 ||
      ticketCount > event.availableSeats
    ) {
      setBookingError('Please select a valid number of tickets.')
      setBookingMessage('')
      return
    }

    if (new Date(event.date) <= new Date()) {
      setBookingError('This event has already started.')
      setBookingMessage('')
      return
    }

    try {
      setBookingLoading(event._id)
      setBookingMessage('')
      setBookingError('')

      await api.post('/bookings', {
        eventId: event._id,
        ticketCount,
      })

      setBookingMessage(
        `Successfully booked ${ticketCount} ticket(s) for ${event.title}.`
      )

      setTicketCounts((previous) => ({
        ...previous,
        [event._id]: 1,
      }))

      await fetchEvents(search, category)
    } catch (err: unknown) {
      const message = isAxiosError(err)
        ? err.response?.data?.message || 'Booking failed. Please try again.'
        : 'Booking failed. Please try again.'

      setBookingError(message)
    } finally {
      setBookingLoading(null)
    }
  }

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })

  return (
    <div className="app">
      <header className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Ticket size={23} />
          </span>
          <span>
            Event<span className="brand-highlight">ly</span>
          </span>
        </Link>

        <button
          className="mobile-menu-button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>

        <nav className={`nav-links ${mobileMenuOpen ? 'nav-open' : ''}`}>
          <Link to="/" onClick={() => setMobileMenuOpen(false)}>
            Home
          </Link>
          <a href="#events" onClick={() => setMobileMenuOpen(false)}>
            Explore Events
          </a>
          <Link
  to="/my-bookings"
  className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
>
  My Bookings
</Link>
          <a href="#about" onClick={() => setMobileMenuOpen(false)}>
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

              <button className="login-button" onClick={handleLogout}>
                <LogOut size={16} />
                Log Out
              </button>
            </>
          ) : (
            <>
              <button
                className="login-button"
                onClick={() => navigate('/login')}
              >
                Log In
              </button>

              <button
                className="signup-button"
                onClick={() => navigate('/register')}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              YOUR NEXT EXPERIENCE STARTS HERE
            </span>

            <h1>
              Discover events.
              <br />
              <span>Make memories.</span>
            </h1>

            <p>
              Find exciting experiences, connect with people and book
              your tickets for events worth remembering.
            </p>

            <a href="#events" className="hero-button">
              Explore Events <ArrowRight size={18} />
            </a>
          </div>

          <div className="hero-decoration">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />

            <div className="hero-ticket">
              <Ticket size={100} strokeWidth={1.2} />
              <span>
                YOUR
                <br />
                NEXT EVENT
              </span>
            </div>

            <div className="floating-card floating-card-one">
              <Music2 size={21} />
              <span>Live Music</span>
            </div>

            <div className="floating-card floating-card-two">
              <CalendarDays size={21} />
              <span>Unforgettable moments</span>
            </div>
          </div>
        </section>

        <section className="events-section" id="events">
          <div className="section-heading">
            <div>
              <span className="eyebrow">FIND YOUR EXPERIENCE</span>
              <h2>Explore Events</h2>
              <p>Discover something exciting happening around you.</p>
            </div>

            <span className="event-count">
              {events.length} {events.length === 1 ? 'Event' : 'Events'}
            </span>
          </div>

          <form className="search-bar" onSubmit={handleSearch}>
            <Search size={21} />

            <input
              type="search"
              placeholder="Search events, venues or experiences..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <button type="submit">Search</button>
          </form>

          <div className="category-list">
            {categories.map(({ name, icon: Icon }) => (
              <button
                key={name}
                className={`category-button ${
                  category === name ? 'active' : ''
                }`}
                onClick={() => handleCategoryChange(name)}
                type="button"
              >
                <Icon size={18} />
                {name}
              </button>
            ))}
          </div>

          {bookingMessage && (
            <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              {bookingMessage}
            </div>
          )}

          {bookingError && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {bookingError}
            </div>
          )}

          {loading ? (
            <div className="message-state">Loading events...</div>
          ) : error ? (
            <div className="message-state error-state">
              {error}
              <button onClick={() => fetchEvents(search, category)}>
                Try again
              </button>
            </div>
          ) : events.length === 0 ? (
            <div className="message-state empty-state">
              <Ticket size={38} />
              <h3>No upcoming events found</h3>
              <p>Try another search or check back later for new events.</p>
            </div>
          ) : (
            <div className="event-grid">
              {events.map((event) => {
                const selectedCount = ticketCounts[event._id] || 1
                const isSoldOut = event.availableSeats <= 0
                const hasStarted = new Date(event.date) <= new Date()

                return (
                  <article className="event-card" key={event._id}>
                    <div className="event-card-art">
                      <span className="event-category">
                        {event.category}
                      </span>

                      <Ticket size={54} strokeWidth={1.1} />

                      <span className="event-code">
                        {event.eventCode}
                      </span>
                    </div>

                    <div className="event-card-content">
                      <div className="event-date">
                        <CalendarDays size={15} />
                        {formatDate(event.date)}
                      </div>

                      <h3>{event.title}</h3>

                      <p className="event-description">
                        {event.description}
                      </p>

                      <div className="event-venue">
                        <MapPin size={15} />
                        {event.venue}
                      </div>

                      <div className="event-card-footer">
                        <div>
                          <span className="price-label">
                            Price per ticket
                          </span>

                          <strong>
                            ₹{event.price.toLocaleString('en-IN')}
                          </strong>
                        </div>

                        <span className="seats-label">
                          {event.availableSeats} seats left
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-3">
                        <select
                          aria-label={`Ticket quantity for ${event.title}`}
                          value={selectedCount}
                          onChange={(e) =>
                            setTicketCounts((previous) => ({
                              ...previous,
                              [event._id]: Number(e.target.value),
                            }))
                          }
                          disabled={isSoldOut || hasStarted}
                          className="w-28 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                        >
                          {Array.from(
                            {
                              length: Math.min(
                                event.availableSeats,
                                10
                              ),
                            },
                            (_, index) => index + 1
                          ).map((count) => (
                            <option key={count} value={count}>
                              {count} {count === 1 ? 'Ticket' : 'Tickets'}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => handleBooking(event)}
                          disabled={
                            isSoldOut ||
                            hasStarted ||
                            bookingLoading === event._id
                          }
                          className="flex-1 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                        >
                          {bookingLoading === event._id
                            ? 'Booking...'
                            : isSoldOut
                              ? 'Sold Out'
                              : hasStarted
                                ? 'Event Started'
                                : 'Book Tickets'}
                        </button>
                      </div>

                      <p className="mt-2 text-right text-xs text-slate-500">
                        Total: ₹
                        {(event.price * selectedCount).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <section className="bottom-banner" id="about">
          <div>
            <span className="eyebrow">MAKE IT HAPPEN</span>
            <h2>Life is better with experiences.</h2>
            <p>Find your next event and make every moment count.</p>
          </div>

          <a href="#events">
            Find an Event <ArrowRight size={18} />
          </a>
        </section>
      </main>

      <footer className="footer">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Ticket size={20} />
          </span>
          <span>
            Event<span className="brand-highlight">ly</span>
          </span>
        </Link>

        <p>Discover. Experience. Remember.</p>

        <span>
          © {new Date().getFullYear()} Evently. All rights reserved.
        </span>
      </footer>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/my-bookings" element={<MyBookings />} />
      <Route
        path="*"
        element={
          <div className="p-10 text-center">
            404 - Page not found
          </div>
        }
      />
    </Routes>
  )
}

export default App
