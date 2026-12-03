import { Link } from 'react-router';
import './Logo.css';

/** A tiny calendar page with the day of the month and the name next to it. */
export default function Logo() {
  return (
    <Link to="/" className="logo">
      <span className="logo-page" aria-hidden="true">
        <span className="logo-page-top" />
        <span className="logo-page-day">{new Date().getDate()}</span>
      </span>
      <span className="logo-text">
        Date<span>Game</span>
      </span>
    </Link>
  );
}
