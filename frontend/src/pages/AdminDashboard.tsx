
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Users,
  X,
  CalendarDays,
  MapPin,
} from 'lucide-react'
import { isAxiosError } from 'axios'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { toast } from 'react-toastify'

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

interface EventForm {
  title: string
  description: string
  category: string
  eventCode: string
  date: string
  venue: string
  price: string
  totalSeats: string
}

const emptyForm: EventForm = {
  title: '',
  description: '',
  category: '',
  eventCode: '',
  date: '',
  venue: '',
  price: '',
  totalSeats: '',
}

function getErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    return error.response?.data?.message || fallback
  }
  return fallback
}

function toLocalDateTime(date: string) {
  const value = new Date(date)
  const offset = value.getTimezoneOffset() * 60000
  return new Date(value.getTime() - offset).toISOString().slice(0, 16)
}

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [events, setEvents] = useState<Event[]>([])
  const [form, setForm] = useState<EventForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [seatsToAdd, setSeatsToAdd] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true)
      const response = await api.get('/events')
      setEvents(response.data.events ?? [])
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load events.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    if (user?.role !== 'admin') {
      navigate('/')
      return
    }

    void fetchEvents()
  }, [isAuthenticated, user, navigate, fetchEvents])

  const handleInputChange = (
    field: keyof EventForm,
    value: string,
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const price = Number(form.price)
    const totalSeats = Number(form.totalSeats)

    if (!Number.isFinite(price) || price < 0) {
      setError('Please enter a valid ticket price.')
      return
    }

    if (!editingId && (!Number.isInteger(totalSeats) || totalSeats < 1)) {
      setError('Total seats must be a positive whole number.')
      return
    }

    if (new Date(form.date).getTime() <= Date.now()) {
      setError('Please select a future event date.')
      return
    }

    const eventData = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      eventCode: form.eventCode.trim().toUpperCase(),
      date: new Date(form.date).toISOString(),
      venue: form.venue.trim(),
      price,
      ...(editingId ? {} : { totalSeats }),
    }

    try {
      setSaving(true)
      setError('')
      setMessage('')

      if (editingId) {
        await api.put(`/events/${editingId}`, eventData)
        setMessage('Event updated successfully.')
      } else {
        await api.post('/events', eventData)
        setMessage('Event created successfully.')
      }

      resetForm()
      await fetchEvents()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to save event.'))
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (event: Event) => {
    setEditingId(event._id)

    setForm({
      title: event.title,
      description: event.description,
      category: event.category,
      eventCode: event.eventCode,
      date: toLocalDateTime(event.date),
      venue: event.venue,
      price: String(event.price),
      totalSeats: String(event.totalSeats),
    })

    setError('')
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = (event: Event) => {
  const deleteEvent = async () => {
    try {
      setError('')
      setMessage('')

      await api.delete(`/events/${event._id}`)

      toast.success('Event deleted successfully.')

      if (editingId === event._id) {
        resetForm()
      }

      await fetchEvents()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to delete event.'))
      toast.error(getErrorMessage(err, 'Unable to delete event.'))
    }
  }

  toast(
    ({ closeToast }) => (
      <div className="space-y-3">
        <p className="font-semibold">Delete "{event.title}" permanently?</p>
        <div className="flex gap-2">
          <button
            onClick={() => {
              closeToast()
              void deleteEvent()
            }}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Delete
          </button>

          <button
            onClick={closeToast}
            className="rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-800"
          >
            Cancel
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

  const handleAddSeats = async (event: Event) => {
    const count = Number(seatsToAdd[event._id])

    if (!Number.isInteger(count) || count < 1) {
      setError('Enter a valid positive number of seats.')
      return
    }

    try {
      setError('')
      setMessage('')

      const response = await api.patch(
        `/events/${event._id}/seats`,
        { seatsToAdd: count },
      )

      setMessage(response.data.message || 'Seats added successfully.')

      setSeatsToAdd((previous) => ({
        ...previous,
        [event._id]: '',
      }))

      await fetchEvents()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to add seats.'))
    }
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null
  }

  const totalSold = events.reduce(
    (sum, e) => sum + (e.totalSeats - e.availableSeats),
    0,
  )
  const revenue = events.reduce(
    (sum, e) => sum + (e.totalSeats - e.availableSeats) * e.price,
    0,
  )

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <div className="mx-auto max-w-[1240px] px-4 pb-24 pt-10 sm:px-6 lg:px-8">

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 no-underline ring-1 ring-line transition hover:text-brand-600 hover:ring-brand-300"
        >
          <ArrowLeft size={17} />
          Back to Homepage
        </Link>

        <div className="page-head mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1>Admin dashboard</h1>
            <p className="mt-3 text-lg text-slate-500">
              Manage events, tickets and seat availability.
            </p>
          </div>

          <div className="rounded-full bg-sun px-5 py-2.5 text-sm font-bold text-ink">
            Admin: {user.name}
          </div>
        </div>

        <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="stat-tile">
            <p>Events</p>
            <strong>{events.length}</strong>
          </div>
          <div className="stat-tile">
            <p>Upcoming</p>
            <strong>
              {events.filter((e) => new Date(e.date) > new Date()).length}
            </strong>
          </div>
          <div className="stat-tile">
            <p>Tickets sold</p>
            <strong>{totalSold.toLocaleString('en-IN')}</strong>
          </div>
          <div className="stat-tile">
            <p>Ticket revenue</p>
            <strong>₹{revenue.toLocaleString('en-IN')}</strong>
          </div>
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

        {/* Create / Edit Event Form */}
        <section className="surface mb-12 p-5 sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-ink">
              {editingId ? 'Edit Event' : 'Create New Event'}
            </h2>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800"
              >
                <X size={17} />
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-semibold text-ink">
                Event Title
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Enter event title"
                className="field"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-ink">
                Event Code
              </label>
              <input
                required
                value={form.eventCode}
                onChange={(e) => handleInputChange('eventCode', e.target.value)}
                placeholder="EVENT2027"
                className="field"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-ink">
                Category
              </label>
              <input
                required
                value={form.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                placeholder="Music, Art, Sports, Technology..."
                className="field"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-ink">
                Venue
              </label>
              <input
                required
                value={form.venue}
                onChange={(e) => handleInputChange('venue', e.target.value)}
                placeholder="Enter event venue"
                className="field"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-ink">
                Event Date and Time
              </label>
              <input
                required
                type="datetime-local"
                value={form.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                className="field"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-ink">
                Ticket Price (₹)
              </label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => handleInputChange('price', e.target.value)}
                placeholder="499"
                className="field"
              />
            </div>

            {!editingId && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-ink">
                  Total Seats
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  value={form.totalSeats}
                  onChange={(e) => handleInputChange('totalSeats', e.target.value)}
                  placeholder="100"
                  className="field"
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-ink">
                Description
              </label>
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Describe the event..."
                className="field resize-y"
              />
            </div>

            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="btn-ink"
              >
                <Plus size={18} />
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Event'
                    : 'Create Event'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-line px-6 py-3 font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Events List */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-ink">
              Manage events
            </h2>

            <button
              type="button"
              onClick={() => void fetchEvents()}
              className="text-sm font-semibold text-brand-600 hover:text-brand-800"
            >
              Refresh Events
            </button>
          </div>

          {loading ? (
            <div className="grid gap-5 lg:grid-cols-2" aria-busy="true">
              {[0, 1].map((i) => (
                <div key={i} className="skeleton-card !h-96" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="message-state empty-state">
              No events found. Create your first event above.
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {events.map((event) => (
                <article
                  key={event._id}
                  className="surface p-6 transition hover:border-brand-300"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                        {event.category}
                      </span>

                      <h3 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-ink">
                        {event.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Code: {event.eventCode}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-display text-3xl font-bold leading-none tracking-tight text-brand-600">
                        ₹{event.price}
                      </p>
                      <p className="text-xs text-slate-500">Per ticket</p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-slate-600">
                    {event.description}
                  </p>

                  <div className="mt-4 space-y-2 text-sm text-slate-600">
                    <p className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      {new Date(event.date).toLocaleString('en-IN')}
                    </p>

                    <p className="flex items-center gap-2">
                      <MapPin size={16} />
                      {event.venue}
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-canvas p-4">
                    <div>
                      <p className="text-xs text-slate-500">Total Seats</p>
                      <p className="mt-1 font-bold text-slate-900">
                        {event.totalSeats}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Available Seats</p>
                      <p className="mt-1 font-bold text-mint">
                        {event.availableSeats}
                      </p>
                    </div>
                  </div>

                  {/* Add Seats */}
                  <div className="mt-5 rounded-2xl border border-line p-4">
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <Users size={17} />
                      Add More Seats
                    </label>

                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={seatsToAdd[event._id] ?? ''}
                        onChange={(e) =>
                          setSeatsToAdd((previous) => ({
                            ...previous,
                            [event._id]: e.target.value,
                          }))
                        }
                        placeholder="Number of seats"
                        className="field min-w-0 flex-1 !rounded-xl !px-3 !py-2 !text-sm"
                      />

                      <button
                        type="button"
                        onClick={() => void handleAddSeats(event)}
                        className="rounded-xl bg-mint px-5 py-2 text-sm font-bold text-white transition hover:brightness-95"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Edit and Delete */}
                  <div className="mt-5 flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(event)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-brand-200 px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(event)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
      <Footer />
    </div>
  )
}
