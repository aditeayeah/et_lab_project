import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getListing } from '../../api/listing.api.js';
import { getListingReviews } from '../../api/review.api.js';
import { getBookedDates } from '../../api/booking.api.js';
import ImageGallery from '../../components/ImageGallery/ImageGallery.jsx';
import BookingWidget from '../../components/BookingWidget/BookingWidget.jsx';
import ReviewCard from '../../components/ReviewCard/ReviewCard.jsx';
import MapView from '../../components/MapView/MapView.jsx';
import { FiStar, FiMapPin, FiUsers, FiHome, FiGrid, FiDroplet, FiWifi, FiAward } from 'react-icons/fi';
import { format } from 'date-fns';
import './ListingDetail.css';

const AMENITY_ICONS = {
  WiFi: <FiWifi size={18} />,
  Pool: '🏊',
  Kitchen: '🍳',
  'Air conditioning': '❄️',
  'Free parking': '🚗',
  'BBQ grill': '🔥',
  'Ocean view': '🌊',
  Fireplace: '🔥',
  'Hot tub': '♨️',
  'Mountain view': '🏔️',
  Sauna: '🧖',
  Gym: '💪',
};

export default function ListingDetail() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [bookedDates, setBookedDates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [listingRes, reviewsRes, datesRes] = await Promise.all([
          getListing(id),
          getListingReviews(id),
          getBookedDates(id),
        ]);
        setListing(listingRes.data.listing);
        setReviews(reviewsRes.data.reviews);
        setBookedDates(datesRes.data.bookings);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id]);

  if (loading) {
    return <div className="loading-center" style={{ minHeight: '100vh' }}><div className="spinner" /></div>;
  }

  if (!listing) {
    return (
      <div className="page-content">
        <div className="container empty-state">
          <span style={{ fontSize: 60 }}>😕</span>
          <h3>Listing not found</h3>
          <Link to="/" className="btn btn-primary">Browse listings</Link>
        </div>
      </div>
    );
  }

  const { title, description, images, pricePerNight, location, host, amenities,
    category, maxGuests, bedrooms, beds, bathrooms, avgRating, reviewCount } = listing;

  return (
    <main className="page-content">
      <div className="container detail">
        {/* Title Section */}
        <div className="detail__header">
          <div>
            <h1 className="detail__title">{title}</h1>
            <div className="detail__meta">
              {avgRating > 0 && (
                <span className="detail__rating">
                  <FiStar size={14} style={{ fill: '#f59e0b', color: '#f59e0b' }} />
                  {avgRating.toFixed(1)} · {reviewCount} review{reviewCount !== 1 ? 's' : ''}
                </span>
              )}
              <span className="detail__location">
                <FiMapPin size={14} />
                {location.city}, {location.country}
              </span>
              <span className="badge badge-brand">{category}</span>
            </div>
          </div>
        </div>

        {/* Gallery */}
        <ImageGallery images={images} title={title} />

        {/* Body */}
        <div className="detail__body">
          <div className="detail__main">
            {/* Quick Stats */}
            <div className="detail__stats">
              <div className="detail__stat">
                <FiUsers size={20} />
                <div>
                  <p className="detail__stat-val">{maxGuests}</p>
                  <p className="detail__stat-key">guests</p>
                </div>
              </div>
              <div className="detail__stat">
                <FiHome size={20} />
                <div>
                  <p className="detail__stat-val">{bedrooms}</p>
                  <p className="detail__stat-key">bedrooms</p>
                </div>
              </div>
              <div className="detail__stat">
                <FiGrid size={20} />
                <div>
                  <p className="detail__stat-val">{beds}</p>
                  <p className="detail__stat-key">beds</p>
                </div>
              </div>
              <div className="detail__stat">
                <FiDroplet size={20} />
                <div>
                  <p className="detail__stat-val">{bathrooms}</p>
                  <p className="detail__stat-key">baths</p>
                </div>
              </div>
            </div>

            <div className="divider" />

            {/* Host */}
            <div className="detail__host">
              {host?.avatar ? (
                <img src={host.avatar} alt={host.name} className="avatar avatar-lg" />
              ) : (
                <div className="avatar-placeholder avatar-lg" style={{ fontSize: 20 }}>
                  {host?.name?.[0]?.toUpperCase()}
                </div>
              )}
              <div>
                <p className="detail__host-name">Hosted by {host?.name}</p>
                <p className="detail__host-since">
                  {host?.bio || `Member since ${host?.joinedAt ? format(new Date(host.joinedAt), 'MMMM yyyy') : ''}`}
                </p>
              </div>
            </div>

            <div className="divider" />

            {/* Description */}
            <div className="detail__description">
              <h2 className="detail__section-title">About this place</h2>
              <p>{description}</p>
            </div>

            <div className="divider" />

            {/* Amenities */}
            <div className="detail__amenities">
              <h2 className="detail__section-title">What this place offers</h2>
              <div className="detail__amenities-grid">
                {amenities.map((a) => (
                  <div key={a} className="detail__amenity">
                    <span>{AMENITY_ICONS[a] || <FiAward size={18} />}</span>
                    <span>{a}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="divider" />

            {/* Map */}
            <div>
              <h2 className="detail__section-title" style={{ marginBottom: 16 }}>Where you'll be</h2>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>
                {location.address}, {location.city}, {location.country}
              </p>
              <MapView
                lat={location.lat}
                lng={location.lng}
                title={title}
                price={pricePerNight}
              />
            </div>

            {/* Reviews */}
            {reviews.length > 0 && (
              <>
                <div className="divider" />
                <div className="detail__reviews">
                  <h2 className="detail__section-title">
                    <FiStar size={20} style={{ color: '#f59e0b', fill: '#f59e0b' }} />
                    {avgRating.toFixed(1)} · {reviews.length} review{reviews.length !== 1 ? 's' : ''}
                  </h2>
                  <div className="detail__reviews-grid">
                    {reviews.map((r) => <ReviewCard key={r._id} review={r} />)}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Booking Widget */}
          <aside className="detail__sidebar">
            <BookingWidget listing={listing} bookedDates={bookedDates} />
          </aside>
        </div>
      </div>
    </main>
  );
}
