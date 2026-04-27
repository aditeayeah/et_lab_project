import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyWishlist } from '../../api/user.api.js';
import ListingCard from '../../components/ListingCard/ListingCard.jsx';
import toast from 'react-hot-toast';

export default function MyWishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getMyWishlist();
        setWishlist(data.wishlist);
      } catch {
        toast.error('Failed to load wishlist');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <main className="page-content">
      <div className="container">
        <div className="section-header">
          <h1 className="section-title">My Wishlist ❤️</h1>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : wishlist.length === 0 ? (
          <div className="empty-state">
            <span style={{ fontSize: 60 }}>❤️</span>
            <h3>Your wishlist is empty</h3>
            <p>Save listings you love by clicking the heart icon.</p>
            <Link to="/" className="btn btn-primary">Explore listings</Link>
          </div>
        ) : (
          <>
            <p className="home__count">{wishlist.length} saved place{wishlist.length !== 1 ? 's' : ''}</p>
            <div className="listing-grid">
              {wishlist.map((l) => <ListingCard key={l._id} listing={l} />)}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
