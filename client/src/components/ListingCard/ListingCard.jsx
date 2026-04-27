import { Link } from 'react-router-dom';
import { FiHeart, FiStar } from 'react-icons/fi';
import { useWishlist } from '../../context/WishlistContext.jsx';
import './ListingCard.css';

export default function ListingCard({ listing }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(listing._id);

  const imgSrc =
    listing.images?.[0] ||
    `https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=600&q=80`;

  return (
    <article className="listing-card card">
      <div className="listing-card__img-wrap">
        <Link to={`/listings/${listing._id}`}>
          <img
            src={imgSrc}
            alt={listing.title}
            className="listing-card__img"
            loading="lazy"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=600&q=80';
            }}
          />
        </Link>
        <button
          className={`listing-card__wishlist ${wishlisted ? 'listing-card__wishlist--active' : ''}`}
          onClick={() => toggleWishlist(listing._id)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <FiHeart size={16} />
        </button>
        {listing.category && (
          <span className="listing-card__category">{listing.category}</span>
        )}
      </div>

      <Link to={`/listings/${listing._id}`} className="listing-card__body">
        <div className="listing-card__top">
          <h3 className="listing-card__title">{listing.title}</h3>
          {listing.avgRating > 0 && (
            <div className="listing-card__rating">
              <FiStar size={13} />
              <span>{listing.avgRating.toFixed(1)}</span>
            </div>
          )}
        </div>

        <p className="listing-card__location">
          {listing.location?.city}, {listing.location?.country}
        </p>

        <div className="listing-card__meta">
          <span className="listing-card__guests">{listing.maxGuests} guests</span>
          <span>·</span>
          <span>{listing.bedrooms} bed{listing.bedrooms !== 1 ? 's' : ''}</span>
        </div>

        <p className="listing-card__price">
          <strong>₹{listing.pricePerNight.toLocaleString('en-IN')}</strong>
          <span> / night</span>
        </p>
      </Link>
    </article>
  );
}
