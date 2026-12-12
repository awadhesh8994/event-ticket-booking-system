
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
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { Route, Routes, useNavigate, useLocation } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Login from './pages/Login'
import Register from './pages/Register'
import MyBookings from './pages/MyBookings'
import AdminDashboard from './pages/AdminDashboard'
import About from './pages/About'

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
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [events, setEvents] = useState<Event[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Events')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [ticketCounts, setTicketCounts] = useState<Record<string, number>>({})
  const [bookingLoading, setBookingLoading] = useState<string | null>(null)
  const [bookingMessage, setBookingMessage] = useState('')
  const [bookingError, setBookingError] = useState('')

  const fetchEvents = async (
    searchTerm = '',
    selectedCategory = 'All Events',
  ) => {
    try {
      setLoading(true)
      setError('')

      const term = searchTerm.trim()
      const categoryParam: Record<string, string> =
        selectedCategory !== 'All Events' ? { category: selectedCategory } : {}

      let fetched: Event[] = []

      if (!term && selectedCategory === 'All Events') {
        // No filters: list all upcoming events
        const response = await api.get('/events')
        fetched = response.data.events ?? []
      } else if (!term) {
        // Category filter only
        const response = await api.get('/events/search', {
          params: categoryParam,
        })
        fetched = response.data.events ?? []
      } else {
        // The search box matches event name OR venue, so query both
        // and merge the results (de-duplicated by id).
        const [byName, byVenue] = await Promise.all([
          api.get('/events/search', { params: { name: term, ...categoryParam } }),
          api.get('/events/search', { params: { venue: term, ...categoryParam } }),
        ])
        const merged = new Map<string, Event>()
        for (const ev of [
          ...(byName.data.events ?? []),
          ...(byVenue.data.events ?? []),
        ] as Event[]) {
          merged.set(ev._id, ev)
        }
        fetched = [...merged.values()].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
        )
      }

      // /events/search also returns past events, so keep only upcoming ones
      const upcomingEvents = fetched.filter(
        (event: Event) => new Date(event.date) > new Date(),
      )

      setEvents(upcomingEvents)
    } catch {
      setError(
        'Unable to load events. Please check that the backend server is running.',
      )
      setEvents([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchEvents()
  }, [])

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void fetchEvents(search, category)
  }

  const handleCategoryChange = (selectedCategory: string) => {
    setCategory(selectedCategory)
    void fetchEvents(search, selectedCategory)
  }


const confirmBooking = (event: Event) => {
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

  toast(
    ({ closeToast }) => (
      <div className="booking-confirm-toast">
        <strong>Confirm your booking</strong>

        <p>{event.title}</p>

        <div className="booking-confirm-details">
          <span>{ticketCount} {ticketCount === 1 ? 'ticket' : 'tickets'}</span>
          <strong>
            ₹{(event.price * ticketCount).toLocaleString('en-IN')}
          </strong>
        </div>

        <p>Would you like to proceed with this booking?</p>

        <div className="booking-confirm-actions">
          <button
            type="button"
            className="booking-cancel-btn"
            onClick={closeToast}
          >
            Cancel
          </button>

          <button
            type="button"
            className="booking-confirm-btn"
            onClick={() => {
              closeToast()
              void handleBooking(event)
            }}
          >
            Confirm Booking
          </button>
        </div>
      </div>
    ),
    {
      autoClose: false,
      closeOnClick: false,
      draggable: false,
    },
  )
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

      await api.post(`/events/${event._id}/book`, {
        tickets: ticketCount,
      })

      setBookingMessage(
        `Successfully booked ${ticketCount} ticket(s) for ${event.title}.`,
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
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })

  return (
    <div className="app">
      

      <main>
        {/* Hero Section */}
        <section className="hero-section" id="home">
          <div className="hero-content">
            <span className="eyebrow">Your next experience starts here</span>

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

          <div className="hero-decoration" aria-hidden="true">
            <div className="hero-sun" />

            <div className="hero-ticket">
              <div className="ticket-main">
                <div className="ticket-top">
                  <Ticket size={22} />
                  <b>ADMIT ONE</b>
                </div>
                <div className="ticket-title">
                  Your
                  <br />
                  next event
                </div>
                <div className="ticket-fields">
                  <div><small>Gate</small><strong>B</strong></div>
                  <div><small>Row</small><strong>12</strong></div>
                  <div><small>Seat</small><strong>07</strong></div>
                </div>
              </div>
              <div className="ticket-stub">
                <div className="ticket-barcode" />
              </div>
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

        {/* Events Section */}
        <section className="events-section" id="events">
          <div className="section-heading">
            <div>
              <h2>Explore Events</h2>
              <p>Discover something exciting happening around you.</p>
            </div>

            <span className="event-count">
              {events.length} {events.length === 1 ? 'Event' : 'Events'}
            </span>
          </div>

          {/* Search */}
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

          {/* Categories */}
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

          {/* Booking Messages */}
          {bookingMessage && (
            <div className="notice notice-success" role="status">
              <CheckCircle2 size={18} className="mt-px shrink-0" />
              {bookingMessage}
            </div>
          )}

          {bookingError && (
            <div className="notice notice-error" role="alert">
              <AlertCircle size={18} className="mt-px shrink-0" />
              {bookingError}
            </div>
          )}

          {/* Event Loading and Results */}
          {loading ? (
            <div className="event-grid" aria-busy="true" aria-label="Loading events">
              {[0, 1, 2].map((i) => (
                <div className="skeleton-card" key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="message-state error-state">
              {error}
              <button onClick={() => void fetchEvents(search, category)}>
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
                const seatPercent = Math.max(
                  0,
                  Math.min(
                    100,
                    (event.availableSeats / Math.max(event.totalSeats, 1)) * 100,
                  ),
                )
                const seatState = isSoldOut
                  ? 'out'
                  : seatPercent <= 20
                    ? 'low'
                    : ''

                return (
                  <article className="event-card" key={event._id}>
                    <div
                      className="event-card-art"
                      data-category={event.category.trim().toLowerCase()}
                    >
                      <span className="event-category">
                        {event.category}
                      </span>

                      <span className="event-code">
                        {event.eventCode}
                      </span>

                      <div className="event-day" aria-hidden="true">
                        <b>{new Date(event.date).getDate()}</b>
                        <span>
                          {new Date(event.date).toLocaleDateString('en-IN', {
                            month: 'short',
                          })}
                        </span>
                      </div>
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

                        <div className="seats-meter">
                          <span className={`seats-label ${seatState}`}>
                            {isSoldOut
                              ? 'Sold out'
                              : seatState === 'low'
                                ? `Only ${event.availableSeats} left`
                                : `${event.availableSeats} seats left`}
                          </span>
                          <div className="seats-track">
                            <div
                              className={`seats-fill ${seatState}`}
                              style={{ width: `${seatPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Ticket Quantity and Booking */}
                      <div className="book-row">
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
                          className="qty-select"
                        >
                          {Array.from(
                            {
                              length: Math.min(
                                event.availableSeats,
                                10,
                              ),
                            },
                            (_, index) => index + 1,
                          ).map((count) => (
                            <option key={count} value={count}>
                              {count} {count === 1 ? 'Ticket' : 'Tickets'}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => confirmBooking(event)}
                          disabled={
                            isSoldOut ||
                            hasStarted ||
                            bookingLoading === event._id
                          }
                          className="book-button"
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

                      <p className="book-total">
                        Total{' '}
                        <b>
                          ₹
                          {(event.price * selectedCount).toLocaleString(
                            'en-IN',
                          )}
                        </b>
                      </p>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* Bottom Banner */}
        <section className="bottom-banner" id="about">
          <div>
            <span className="eyebrow">Make it happen</span>
            <h2>Life is better live.</h2>
            <p>Find your next event and make every moment count.</p>
          </div>

          <a href="#events">
            Find an Event <ArrowRight size={18} />
          </a>
        </section>
      </main>
    </div>
  )
}

function App() {

    const location = useLocation()

    const hideLayout = ['/login', '/register'].includes(location.pathname)
  return (
    <>
    {!hideLayout && <Navbar />}
      <Routes>

      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/my-bookings" element={<MyBookings />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/about" element={<About />} />

      <Route
        path="*"
        element={
          <div className="grid min-h-screen place-items-center px-6 text-center">
            <div>
              <p className="font-display text-[clamp(96px,22vw,220px)] font-bold leading-none tracking-tighter text-brand-600">
                404
              </p>
              <h1 className="mt-2 text-3xl font-bold">This page left early.</h1>
              <p className="mt-2 text-slate-500">
                The link may be broken, or the page may have moved.
              </p>
              <a href="/" className="btn-ink mt-8 no-underline">
                Back to events
              </a>
            </div>
          </div>
        }
      />
      
          </Routes>
          {!hideLayout && <Footer />}

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
      />
    </>
  )
}

export default App
