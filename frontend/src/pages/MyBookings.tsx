
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarDays, MapPin, Ticket, XCircle, ArrowLeft } from 'lucide-react'
import { isAxiosError } from 'axios'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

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

  const handleCancel = async (booking: Booking) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return
    }

    try {
      setCancellingId(booking._id)
      setError('')
      setMessage('')

      const response = await api.patch(
        `/bookings/${booking._id}/cancel`,
      )

      setMessage(response.data.message || 'Booking cancelled successfully.')
      await fetchBookings()
    } catch (err) {
      if (isAxiosError(err)) {
        setError(err.response?.data?.message || 'Unable to cancel booking.')
      } else {
        setError('Something went wrong while cancelling the booking.')
      }
    } finally {
      setCancellingId(null)
    }
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
        >
          <ArrowLeft size={17} />
          Back to Events
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            My Bookings
          </h1>
          <p className="mt-2 text-slate-500">
            View and manage your event ticket bookings.
          </p>
        </div>

        {message && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-slate-500 shadow-sm">
            Loading your bookings...
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <Ticket className="mx-auto mb-4 text-indigo-500" size={42} />
            <h2 className="text-xl font-semibold text-slate-800">
              No bookings yet
            </h2>
            <p className="mt-2 text-slate-500">
              You haven't booked any events yet.
            </p>
            <Link
              to="/"
              className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
            >
              Explore Events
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
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        {booking.event?.title || 'Event unavailable'}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Booking ID: {booking._id}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        booking.status === 'booked'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {booking.status === 'booked' ? 'Confirmed' : 'Cancelled'}
                    </span>
                  </div>

                  {booking.event && (
                    <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                      <p className="flex items-center gap-2">
                        <CalendarDays size={17} className="text-indigo-500" />
                        {formatDate(booking.event.date)}
                      </p>

                      <p className="flex items-center gap-2">
                        <MapPin size={17} className="text-indigo-500" />
                        {booking.event.venue}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-4">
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
                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <XCircle size={17} />
                        {cancellingId === booking._id
                          ? 'Cancelling...'
                          : 'Cancel Booking'}
                      </button>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
