import { Link } from 'react-router-dom';
import './NotFound.css';

export default function NotFound() {
  return (
    <main className="page-content notfound">
      <div className="notfound__content">
        <div className="notfound__emoji">🏚️</div>
        <h1 className="notfound__code">404</h1>
        <h2 className="notfound__title">Page not found</h2>
        <p className="notfound__sub">
          We couldn't find the page you were looking for. It may have been moved or deleted.
        </p>
        <Link to="/" className="btn btn-primary btn-lg">
          Back to Home
        </Link>
      </div>
    </main>
  );
}
