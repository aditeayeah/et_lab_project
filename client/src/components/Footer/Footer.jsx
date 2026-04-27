import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <span className="footer__logo">🏠 StayBnb</span>
          <p className="footer__tagline">Find your perfect place to stay, anywhere in India.</p>
        </div>

        <div className="footer__links">
          <div className="footer__col">
            <h4>Explore</h4>
            <Link to="/?category=Beach">Beach</Link>
            <Link to="/?category=Mountain">Mountain</Link>
            <Link to="/?category=City">City</Link>
            <Link to="/?category=Luxury">Luxury</Link>
          </div>
          <div className="footer__col">
            <h4>Hosting</h4>
            <Link to="/register?role=host">Become a Host</Link>
            <Link to="/dashboard">Host Dashboard</Link>
            <Link to="/listings/new">Add Listing</Link>
          </div>
          <div className="footer__col">
            <h4>Account</h4>
            <Link to="/login">Log In</Link>
            <Link to="/register">Sign Up</Link>
            <Link to="/profile">Profile</Link>
            <Link to="/trips">My Trips</Link>
          </div>
        </div>
      </div>
      <div className="footer__bottom">
        <p>© {new Date().getFullYear()} StayBnb. All rights reserved.</p>
      </div>
    </footer>
  );
}
