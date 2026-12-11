
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarDays, MapPin, Ticket, XCircle, ArrowLeft } from 'lucide-react'
import { isAxiosError } from 'axios'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { toast } from 'react-toastify'

interface BookingEvent {
  _id: string
  title: string
  eventCode: string
  date: string
  venue: string
}

interface Booking {
  _id: string
  ticketCount: number
  pricePerTicket: number
  totalPrice: number
  bookingDate: string
  status: 'booked' | 'cancelled'
  event: BookingEvent | null
}

function formatDate(date: string) {
  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(price)
}

export default function MyBookings() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [cancellingId, setCancellingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/bookings/my')
      setBookings(response.data.bookings ?? [])
    } catch (err) {
      if (isAxiosError(err)) {
        setError(err.response?.data?.message || 'Unable to load your bookings.')
      } else {
        setError('Something went wrong while loading bookings.')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    void fetchBookings()
  }, [isAuthenticated, navigate, fetchBookings])

  const handleCancel = (booking: Booking) => {
  const cancelBooking = async () => {
    try {
      setCancellingId(booking._id)
      setError('')
      setMessage('')

      const response = await api.patch(
        `/bookings/${booking._id}/cancel`,
      )

      toast.success(
        response.data.message || 'Booking cancelled successfully.',
      )

      await fetchBookings()
    } catch (err) {
      if (isAxiosError(err)) {
        const errorMessage =
          err.response?.data?.message || 'Unable to cancel booking.'

        setError(errorMessage)
        toast.error(errorMessage)
      } else {
        setError('Something went wrong while cancelling the booking.')
        toast.error('Something went wrong while cancelling the booking.')
      }
    } finally {
      setCancellingId(null)
    }
  }

  toast(
    ({ closeToast }) => (
      <div className="space-y-3">
        <p className="font-semibold">
          Are you sure you want to cancel this booking?
        </p>

        <div className="flex gap-2">
          <button
            onClick={() => {
              closeToast()
              void cancelBooking()
            }}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Confirm
          </button>

          <button
            onClick={closeToast}
            className="rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-800"
          >
            Keep Booking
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

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <div className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 no-underline ring-1 ring-line transition hover:text-brand-600 hover:ring-brand-300"
        >
          <ArrowLeft size={17} />
          Back to Events
        </Link>

        <div className="page-head mb-10">
          <h1>My bookings</h1>
          <p className="mt-3 text-lg text-slate-500">
            View and manage your event ticket bookings.
          </p>
        </div>

        {message && (
          <div className="notice notice-success" role="status">
            {message}
          </div>
        )}

        {error && (
          <div className="notice notice-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-5" aria-busy="true">
            {[0, 1].map((i) => (
              <div key={i} className="skeleton-card !h-52" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="message-state empty-state">
            <Ticket size={42} />
            <h3>No bookings yet</h3>
            <p>Book your first event and your tickets will show up here.</p>
            <Link to="/" className="btn-ink mt-5 no-underline">
              Explore events
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => {
              const canCancel =
                booking.status === 'booked' &&
                booking.event !== null &&
                new Date(booking.event.date).getTime() > Date.now()

              return (
                <article
                  key={booking._id}
                  className="surface booking-ticket"
                >
                  <div
                    className={`booking-stub ${
                      booking.status === 'booked' ? '' : 'cancelled'
                    }`}
                  >
                    <b>
                      {booking.event
                        ? new Date(booking.event.date).getDate()
                        : '–'}
                    </b>
                    <span>
                      {booking.event
                        ? new Date(booking.event.date).toLocaleDateString(
                            'en-IN',
                            { month: 'short', year: 'numeric' },
                          )
                        : ''}
                    </span>
                  </div>

                  <div className="min-w-0 p-5 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
                        {booking.event?.title || 'Event unavailable'}
                      </h2>
                      <p className="mt-1 break-all text-xs text-slate-400">
                        Booking ID: {booking._id}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                        booking.status === 'booked'
                          ? 'bg-[#e6f7ef] text-[#0b6b47]'
                          : 'bg-[#fdeced] text-[#a1262d]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          booking.status === 'booked' ? 'bg-mint' : 'bg-red-500'
                        }`}
                      />
                      {booking.status === 'booked' ? 'Confirmed' : 'Cancelled'}
                    </span>
                  </div>

                  {booking.event && (
                    <div className="mt-5 grid gap-3 text-[15px] text-slate-600 sm:grid-cols-2">
                      <p className="flex items-center gap-2">
                        <CalendarDays size={17} className="text-brand-500" />
                        {formatDate(booking.event.date)}
                      </p>

                      <p className="flex items-center gap-2">
                        <MapPin size={17} className="text-brand-500" />
                        {booking.event.venue}
                      </p>
                    </div>
                  )}

                  <div className="mt-6 grid grid-cols-2 gap-5 rounded-2xl bg-canvas p-5 sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-slate-500">Tickets</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {booking.ticketCount}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Price per ticket</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {formatPrice(booking.pricePerTicket)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Total amount</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {formatPrice(booking.totalPrice)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Booked on</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {formatDate(booking.bookingDate)}
                      </p>
                    </div>
                  </div>

                  {canCancel && (
                    <div className="mt-5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => void handleCancel(booking)}
                        disabled={cancellingId !== null}
                        className="inline-flex items-center gap-2 rounded-full border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <XCircle size={17} />
                        {cancellingId === booking._id
                          ? 'Cancelling...'
                          : 'Cancel Booking'}
                      </button>
                    </div>
                  )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}
