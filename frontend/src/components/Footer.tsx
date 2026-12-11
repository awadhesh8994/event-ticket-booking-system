
import { Link } from 'react-router-dom'
import { Ticket } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="w-full border-t border-gray-100 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-7 text-center sm:flex-row sm:text-left lg:px-8">

        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-extrabold text-gray-900 no-underline"
        >
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-violet-600 text-white">
            <Ticket size={21} />
          </span>

          <span>
            Event<span className="text-violet-600">ly</span>
          </span>
        </Link>

        <p className="text-sm text-gray-500">
          Making event experiences simple, seamless, and memorable.
        </p>

        <p className="text-xs text-gray-400">
          © {new Date().getFullYear()} Evently. All rights reserved.
        </p>

      </div>
    </footer>
  )
}
