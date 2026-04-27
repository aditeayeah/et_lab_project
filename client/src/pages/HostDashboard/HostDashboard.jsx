import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyListings, deleteListing } from '../../api/listing.api.js';
import { getMyReservations, cancelBooking } from '../../api/booking.api.js';
import { getHostStats } from '../../api/user.api.js';
import { FiPlus, FiEdit2, FiTrash2, FiStar, FiUsers, FiHome, FiTrendingUp, FiCalendar } from 'react-icons/fi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import './HostDashboard.css';

export default function HostDashboard() {
  const [listings, setListings] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [stats, setStats] = useState(null);
  const [tab, setTab] = useState('listings');
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [listingsRes, reservationsRes, statsRes] = await Promise.all([
        getMyListings(),
        getMyReservations(),
        getHostStats(),
      ]);
      setListings(listingsRes.data.listings);
      setReservations(reservationsRes.data.bookings);
      setStats(statsRes.data);
    } catch (err) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    try {
      await deleteListing(id);
      toast.success('Listing deleted');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleCancelReservation = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    try {
      await cancelBooking(id);
      toast.success('Reservation cancelled');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed');
    }
  };

  return (
    <main className="page-content">
      <div className="container">
        <div className="section-header">
          <h1 className="section-title">Host Dashboard 🏠</h1>
          <Link to="/listings/new" className="btn btn-primary btn-sm">
            <FiPlus size={15} /> New Listing
          </Link>
        </div>

        {/* Stats */}
        {stats && (
          <div className="dashboard-stats">
            <div className="stat-card card">
              <FiHome size={22} className="stat-card__icon" />
              <p className="stat-card__val">{stats.totalListings}</p>
              <p className="stat-card__label">Active Listings</p>
            </div>
            <div className="stat-card card">
              <FiTrendingUp size={22} className="stat-card__icon" />
              <p className="stat-card__val">₹{stats.totalEarnings?.toLocaleString('en-IN')}</p>
              <p className="stat-card__label">Total Earnings</p>
            </div>
            <div className="stat-card card">
              <FiCalendar size={22} className="stat-card__icon" />
              <p className="stat-card__val">{stats.upcomingBookings}</p>
              <p className="stat-card__label">Upcoming Stays</p>
            </div>
            <div className="stat-card card">
              <FiUsers size={22} className="stat-card__icon" />
              <p className="stat-card__val">{stats.totalBookings}</p>
              <p className="stat-card__label">Total Bookings</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`dashboard-tab ${tab === 'listings' ? 'dashboard-tab--active' : ''}`}
            onClick={() => setTab('listings')}
          >
            <FiHome size={16} /> Listings ({listings.length})
          </button>
          <button
            className={`dashboard-tab ${tab === 'reservations' ? 'dashboard-tab--active' : ''}`}
            onClick={() => setTab('reservations')}
          >
            <FiCalendar size={16} /> Reservations ({reservations.length})
          </button>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : tab === 'listings' ? (
          <div className="dashboard-listings">
            {listings.length === 0 ? (
              <div className="empty-state">
                <span style={{ fontSize: 60 }}>🏠</span>
                <h3>No listings yet</h3>
                <p>Create your first listing to start hosting</p>
                <Link to="/listings/new" className="btn btn-primary"><FiPlus size={15} /> Create Listing</Link>
              </div>
            ) : (
              listings.map((l) => (
                <div key={l._id} className="dashboard-listing card">
                  <img
                    src={l.images?.[0] || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=200&q=80'}
                    alt={l.title}
                    className="dashboard-listing__img"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=200&q=80'; }}
                  />
                  <div className="dashboard-listing__info">
                    <h3>{l.title}</h3>
                    <p>{l.location?.city}, {l.location?.country}</p>
                    <div style={{ display: 'flex', gap: 'var(--gap-sm)', alignItems: 'center', marginTop: 4, flexWrap: 'wrap' }}>
                      <span className="badge badge-brand">{l.category}</span>
                      {l.avgRating > 0 && (
                        <span style={{ fontSize: 13, color: '#f59e0b', display: 'flex', alignItems: 'center', gap: 3 }}>
                          <FiStar size={13} style={{ fill: '#f59e0b' }} /> {l.avgRating.toFixed(1)}
                        </span>
                      )}
                      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>₹{l.pricePerNight?.toLocaleString('en-IN')}/night</span>
                    </div>
                  </div>
                  <div className="dashboard-listing__actions">
                    <Link to={`/listings/${l._id}`} className="btn btn-ghost btn-sm">View</Link>
                    <Link to={`/listings/${l._id}/edit`} className="btn btn-ghost btn-sm">
                      <FiEdit2 size={13} /> Edit
                    </Link>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--error)' }} onClick={() => handleDelete(l._id)}>
                      <FiTrash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="dashboard-reservations">
            {reservations.length === 0 ? (
              <div className="empty-state">
                <span style={{ fontSize: 60 }}>📅</span>
                <h3>No reservations yet</h3>
                <p>Reservations from guests will appear here</p>
              </div>
            ) : (
              <div className="reservations-table">
                <div className="reservations-table__head">
                  <span>Guest</span><span>Listing</span><span>Dates</span><span>Guests</span><span>Amount</span><span>Status</span><span></span>
                </div>
                {reservations.map((b) => (
                  <div key={b._id} className="reservations-table__row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="avatar-placeholder" style={{ width: 32, height: 32, fontSize: 13 }}>
                        {b.guest?.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 600 }}>{b.guest?.name}</p>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{b.guest?.email}</p>
                      </div>
                    </div>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{b.listing?.title}</span>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      {format(new Date(b.checkIn), 'MMM d')} – {format(new Date(b.checkOut), 'MMM d')}
                    </span>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{b.guests}</span>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>₹{b.totalPrice?.toLocaleString('en-IN')}</span>
                    <span className={`badge ${b.status === 'confirmed' ? 'badge-success' : b.status === 'cancelled' ? 'badge-error' : 'badge-warning'}`}>
                      {b.status}
                    </span>
                    {b.status === 'confirmed' && (
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--error)' }} onClick={() => handleCancelReservation(b._id)}>
                        Cancel
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
