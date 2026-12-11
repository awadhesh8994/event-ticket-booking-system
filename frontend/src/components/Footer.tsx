import { Link } from 'react-router-dom'
import { Ticket } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Ticket size={22} />
          </span>
          <span>
            Event<span className="brand-highlight">Ease</span>
          </span>
        </Link>

        <p>
          Making event experiences simple, seamless, and memorable.
        </p>

        <p>
          © {new Date().getFullYear()} EventEase. All rights reserved.
        </p>
      </div>
    </footer>
  )
}