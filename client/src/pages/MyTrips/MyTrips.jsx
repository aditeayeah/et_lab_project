import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyTrips, cancelBooking } from '../../api/booking.api.js';
import { format } from 'date-fns';
import { FiMapPin, FiCalendar, FiUsers, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './MyTrips.css';

const STATUS_COLORS = {
  confirmed: 'badge-success',
  pending: 'badge-warning',
  cancelled: 'badge-error',
  completed: 'badge',
};

export default function MyTrips() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTrips = async () => {
    try {
      const { data } = await getMyTrips();
      setBookings(data.bookings);
    } catch (err) {
      toast.error('Failed to load trips');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTrips(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await cancelBooking(id);
      toast.success('Booking cancelled');
      fetchTrips();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed');
    }
  };

  return (
    <main className="page-content">
      <div className="container">
        <div className="section-header">
          <h1 className="section-title">My Trips ✈️</h1>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : bookings.length === 0 ? (
          <div className="empty-state">
            <span style={{ fontSize: 60 }}>✈️</span>
            <h3>No trips yet</h3>
            <p>Start exploring and book your first stay!</p>
            <Link to="/" className="btn btn-primary">Explore listings</Link>
          </div>
        ) : (
          <div className="trips-grid">
            {bookings.map((b) => (
              <article key={b._id} className="trip-card card">
                <Link to={`/listings/${b.listing?._id}`} className="trip-card__img-wrap">
                  <img
                    src={b.listing?.images?.[0] || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&q=80'}
                    alt={b.listing?.title}
                    className="trip-card__img"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&q=80'; }}
                  />
                </Link>
                <div className="trip-card__body">
                  <div className="trip-card__top">
                    <h3 className="trip-card__title">
                      <Link to={`/listings/${b.listing?._id}`}>{b.listing?.title}</Link>
                    </h3>
                    <span className={`badge ${STATUS_COLORS[b.status] || 'badge'}`}>
                      {b.status}
                    </span>
                  </div>
                  <div className="trip-card__details">
                    <span><FiMapPin size={13} /> {b.listing?.location?.city}, {b.listing?.location?.country}</span>
                    <span><FiCalendar size={13} /> {format(new Date(b.checkIn), 'MMM d')} – {format(new Date(b.checkOut), 'MMM d, yyyy')}</span>
                    <span><FiUsers size={13} /> {b.guests} guest{b.guests !== 1 ? 's' : ''} · {b.nights} night{b.nights !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="trip-card__footer">
                    <span className="trip-card__price">Total: <strong>₹{b.totalPrice?.toLocaleString('en-IN')}</strong></span>
                    {b.status === 'confirmed' && (
                      <button
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--error)' }}
                        onClick={() => handleCancel(b._id)}
                      >
                        <FiX size={13} /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
