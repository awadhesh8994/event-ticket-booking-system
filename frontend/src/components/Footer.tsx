import { Link } from 'react-router-dom'
import { Ticket } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="w-full border-t border-line bg-white">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-sm">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-ink no-underline"
          >
            <span className="grid h-10 w-10 -rotate-6 place-items-center rounded-xl bg-brand-600 text-white">
              <Ticket size={22} />
            </span>
            <span>
              Event<span className="text-brand-600">ly</span>
            </span>
          </Link>

          <p className="mt-4 text-[15px] leading-relaxed text-slate-500">
            Making event experiences simple, seamless, and memorable.
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold text-slate-600">
          <a href="/#events" className="no-underline hover:text-brand-600">Explore events</a>
          <Link to="/my-bookings" className="no-underline hover:text-brand-600">My bookings</Link>
          <Link to="/about" className="no-underline hover:text-brand-600">About</Link>
        </nav>
      </div>

      <div className="border-t border-line">
        <p className="mx-auto max-w-[1240px] px-5 py-5 text-xs text-slate-400 sm:px-8">
          © {new Date().getFullYear()} Evently. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
