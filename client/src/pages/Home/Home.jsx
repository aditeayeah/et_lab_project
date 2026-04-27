import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getListings } from '../../api/listing.api.js';
import ListingCard from '../../components/ListingCard/ListingCard.jsx';
import CategoryFilter from '../../components/CategoryFilter/CategoryFilter.jsx';
import { FiSliders, FiSearch, FiX } from 'react-icons/fi';
import './Home.css';

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const category = searchParams.get('category') || '';
  const city = searchParams.get('city') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const guests = searchParams.get('guests') || '';

  const [filterForm, setFilterForm] = useState({ minPrice, maxPrice, guests });

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (category) params.category = category;
      if (city) params.city = city;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (guests) params.guests = guests;
      const { data } = await getListings(params);
      setListings(data.listings);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [category, city, minPrice, maxPrice, guests, page]);

  useEffect(() => {
    setPage(1);
  }, [category, city, minPrice, maxPrice, guests]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleCategorySelect = (cat) => {
    const params = new URLSearchParams(searchParams);
    if (cat) params.set('category', cat);
    else params.delete('category');
    params.delete('page');
    setSearchParams(params);
  };

  const applyFilters = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (filterForm.minPrice) params.set('minPrice', filterForm.minPrice);
    else params.delete('minPrice');
    if (filterForm.maxPrice) params.set('maxPrice', filterForm.maxPrice);
    else params.delete('maxPrice');
    if (filterForm.guests) params.set('guests', filterForm.guests);
    else params.delete('guests');
    setSearchParams(params);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setSearchParams({});
    setFilterForm({ minPrice: '', maxPrice: '', guests: '' });
  };

  const hasActiveFilters = category || city || minPrice || maxPrice || guests;

  return (
    <main className="page-content">
      {/* Hero */}
      <section className="hero">
        <div className="hero__bg" />
        <div className="container hero__content">
          <h1 className="hero__title">
            Find Your Perfect<br />
            <span className="hero__title-accent">Place to Stay</span>
          </h1>
          <p className="hero__sub">
            Discover unique homes, havelis, houseboats, and more across India.
          </p>
        </div>
      </section>

      <div className="container home__main">
        {/* Filters Bar */}
        <div className="home__toolbar">
          <CategoryFilter selected={category} onSelect={handleCategorySelect} />
          <div className="home__toolbar-right">
            {hasActiveFilters && (
              <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
                <FiX size={14} /> Clear filters
              </button>
            )}
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setShowFilters(true)}
              id="open-filters-btn"
            >
              <FiSliders size={14} /> Filters
            </button>
          </div>
        </div>

        {/* Active city search banner */}
        {city && (
          <div className="home__search-banner">
            <FiSearch size={16} />
            <span>Results for: <strong>{city}</strong></span>
            <button onClick={() => { const p = new URLSearchParams(searchParams); p.delete('city'); setSearchParams(p); }}>
              <FiX size={14} />
            </button>
          </div>
        )}

        {/* Count */}
        {!loading && (
          <p className="home__count">
            {total > 0 ? `${total.toLocaleString()} place${total !== 1 ? 's' : ''} found` : ''}
          </p>
        )}

        {/* Grid */}
        {loading ? (
          <div className="loading-center">
            <div className="spinner" />
          </div>
        ) : listings.length === 0 ? (
          <div className="empty-state">
            <span style={{ fontSize: 60 }}>🏠</span>
            <h3>No listings found</h3>
            <p>Try adjusting your filters or search in a different location.</p>
            <button className="btn btn-primary" onClick={clearFilters}>Browse all listings</button>
          </div>
        ) : (
          <div className="listing-grid">
            {listings.map((l) => (
              <ListingCard key={l._id} listing={l} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="home__pagination">
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                className={`home__page-btn ${p === page ? 'home__page-btn--active' : ''}`}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Filters Modal */}
      {showFilters && (
        <div className="modal-overlay" onClick={() => setShowFilters(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 20 }}>Filters</h2>
              <button className="btn-icon" onClick={() => setShowFilters(false)}><FiX size={18} /></button>
            </div>
            <form onSubmit={applyFilters} className="filters-form">
              <div className="input-group">
                <label className="input-label">Price range (per night)</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <input
                    className="input"
                    type="number"
                    placeholder="Min ₹"
                    value={filterForm.minPrice}
                    onChange={(e) => setFilterForm((f) => ({ ...f, minPrice: e.target.value }))}
                  />
                  <input
                    className="input"
                    type="number"
                    placeholder="Max ₹"
                    value={filterForm.maxPrice}
                    onChange={(e) => setFilterForm((f) => ({ ...f, maxPrice: e.target.value }))}
                  />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Minimum guests</label>
                <input
                  className="input"
                  type="number"
                  placeholder="e.g. 4"
                  min="1"
                  value={filterForm.guests}
                  onChange={(e) => setFilterForm((f) => ({ ...f, guests: e.target.value }))}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }}>
                Apply Filters
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
