import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { FiSearch, FiMenu, FiX, FiUser, FiHeart, FiMap, FiLogOut, FiSettings, FiHome } from 'react-icons/fi';
import { MdOutlineExplore } from 'react-icons/md';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?city=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner">
        {/* Logo */}
        <Link to="/" className="navbar__logo">
          <span className="navbar__logo-icon">SN</span>
          <span className="navbar__logo-text">StayBnb</span>
        </Link>

        {/* Search Bar */}
        <form className="navbar__search" onSubmit={handleSearch}>
          <FiSearch className="navbar__search-icon" />
          <input
            type="text"
            placeholder="Search Goa, Manali, Jaipur..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="navbar__search-input"
            id="navbar-search"
          />
          <button type="submit" className="navbar__search-btn">Search</button>
        </form>

        {/* Right */}
        <div className="navbar__right">
          {user?.role === 'host' || user?.role === 'admin' ? (
            <Link to="/listings/new" className="btn btn-ghost btn-sm navbar__host-btn">
              + Add Listing
            </Link>
          ) : (
            <Link to="/register?role=host" className="btn btn-ghost btn-sm navbar__host-btn">
              Become a Host
            </Link>
          )}

          {/* User Menu */}
          <div className="navbar__menu-wrap" ref={menuRef}>
            <button
              className="navbar__menu-btn"
              onClick={() => setMenuOpen((o) => !o)}
              id="navbar-user-menu"
              aria-label="User menu"
            >
              <FiMenu size={18} />
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="avatar avatar-sm" />
              ) : (
                <div className="avatar-placeholder avatar-sm" style={{ fontSize: 13 }}>
                  {user ? user.name?.[0]?.toUpperCase() : <FiUser size={16} />}
                </div>
              )}
            </button>

            {menuOpen && (
              <div className="navbar__dropdown">
                {user ? (
                  <>
                    <div className="navbar__dropdown-header">
                      <p className="navbar__dropdown-name">{user.name}</p>
                      <p className="navbar__dropdown-email">{user.email}</p>
                    </div>
                    <div className="navbar__dropdown-divider" />
                    <Link to="/profile" className="navbar__dropdown-item">
                      <FiUser size={15} /> Profile
                    </Link>
                    <Link to="/trips" className="navbar__dropdown-item">
                      <FiMap size={15} /> My Trips
                    </Link>
                    <Link to="/wishlist" className="navbar__dropdown-item">
                      <FiHeart size={15} /> Wishlist
                    </Link>
                    {(user.role === 'host' || user.role === 'admin') && (
                      <Link to="/dashboard" className="navbar__dropdown-item">
                        <FiHome size={15} /> Host Dashboard
                      </Link>
                    )}
                    <div className="navbar__dropdown-divider" />
                    <button className="navbar__dropdown-item navbar__dropdown-item--danger" onClick={handleLogout}>
                      <FiLogOut size={15} /> Log Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="navbar__dropdown-item navbar__dropdown-item--bold">
                      Log in
                    </Link>
                    <Link to="/register" className="navbar__dropdown-item">
                      Sign up
                    </Link>
                    <div className="navbar__dropdown-divider" />
                    <Link to="/register?role=host" className="navbar__dropdown-item">
                      Become a Host
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
