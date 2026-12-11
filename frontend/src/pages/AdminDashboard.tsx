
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

  const handleDelete = async (event: Event) => {
    if (!window.confirm(`Delete "${event.title}" permanently?`)) {
      return
    }

    try {
      setError('')
      setMessage('')

      await api.delete(`/events/${event._id}`)

      setMessage('Event deleted successfully.')

      if (editingId === event._id) {
        resetForm()
      }

      await fetchEvents()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to delete event.'))
    }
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

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
        >
          <ArrowLeft size={17} />
          Back to Homepage
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-slate-500">
              Manage events, tickets and seat availability.
            </p>
          </div>

          <div className="rounded-lg bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700">
            Admin: {user.name}
          </div>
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

        {/* Create / Edit Event Form */}
        <section className="mb-10 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">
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
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Event Title
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Enter event title"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Event Code
              </label>
              <input
                required
                value={form.eventCode}
                onChange={(e) => handleInputChange('eventCode', e.target.value)}
                placeholder="EVENT2027"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Category
              </label>
              <input
                required
                value={form.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                placeholder="Music, Art, Sports, Technology..."
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Venue
              </label>
              <input
                required
                value={form.venue}
                onChange={(e) => handleInputChange('venue', e.target.value)}
                placeholder="Enter event venue"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Event Date and Time
              </label>
              <input
                required
                type="datetime-local"
                value={form.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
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
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            {!editingId && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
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
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Description
              </label>
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Describe the event..."
                className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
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
                  className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-600 hover:bg-slate-50"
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
            <h2 className="text-xl font-bold text-slate-900">
              Manage Events
            </h2>

            <button
              type="button"
              onClick={() => void fetchEvents()}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Refresh Events
            </button>
          </div>

          {loading ? (
            <div className="rounded-xl bg-white p-10 text-center text-slate-500 shadow-sm">
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-xl bg-white p-10 text-center text-slate-500 shadow-sm">
              No events found. Create your first event above.
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {events.map((event) => (
                <article
                  key={event._id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                        {event.category}
                      </span>

                      <h3 className="mt-3 text-lg font-bold text-slate-900">
                        {event.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Code: {event.eventCode}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-bold text-indigo-600">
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

                  <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-4">
                    <div>
                      <p className="text-xs text-slate-500">Total Seats</p>
                      <p className="mt-1 font-bold text-slate-900">
                        {event.totalSeats}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Available Seats</p>
                      <p className="mt-1 font-bold text-green-600">
                        {event.availableSeats}
                      </p>
                    </div>
                  </div>

                  {/* Add Seats */}
                  <div className="mt-5 rounded-lg border border-slate-200 p-4">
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
                        className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      />

                      <button
                        type="button"
                        onClick={() => void handleAddSeats(event)}
                        className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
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
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-indigo-200 px-4 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(event)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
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
    </div>
  )
}
