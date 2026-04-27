/**
 * Login Page
 * ----------
 * Simple login form that:
 *  1. Takes email + password from the user
 *  2. Calls login() from AuthContext → POST /api/auth/login
 *  3. The server validates credentials and returns a JWT token
 *  4. The token is saved in localStorage, user is redirected
 *
 * Demo buttons let faculty log in instantly without typing credentials.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import './Auth.css';

// Pre-seeded demo accounts in the database
const DEMO_ACCOUNTS = [
  { label: 'Demo Host Account', email: 'host@staybnb.com', password: 'password123', hint: 'Can create listings and open host dashboard' },
  { label: 'Demo Guest Account', email: 'guest@staybnb.com', password: 'password123', hint: 'Can browse listings and make bookings' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm]           = useState({ email: '', password: '' });
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const sanitizedEmail = form.email.trim().toLowerCase();
    const sanitizedPassword = form.password.trim();

    if (!sanitizedEmail || !sanitizedPassword) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(sanitizedEmail, sanitizedPassword);
      // Hosts → dashboard, Guests → home
      navigate(user.role === 'host' ? '/dashboard' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (account) => {
    setError('');
    setForm({ email: account.email, password: account.password });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        {/* Header */}
        <div className="auth-card__logo">SN</div>
        <h1 className="auth-card__title">Welcome back</h1>
        <p className="auth-card__sub">Sign in to your StayBnb account</p>

        {/* ── Demo Accounts (for faculty presentation) ── */}
        <div className="auth-demo-section">
          <p className="auth-demo-label">Quick demo login</p>
          <div className="auth-demo-buttons">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                className="auth-demo-btn"
                onClick={() => fillDemo(acc)}
                title={acc.hint}
              >
                {acc.label}
              </button>
            ))}
          </div>
          <p className="auth-demo-hint">
            Click a button above to fill the form, then press <strong>Sign in</strong>
          </p>
        </div>

        <div className="auth-divider"><span>or enter manually</span></div>

        {/* Error message */}
        {error && <div className="auth-error">{error}</div>}

        {/* Login form */}
        <form className="auth-form" onSubmit={handleSubmit}>

          <div className="input-group">
            <label className="input-label" htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              autoComplete="email"
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="login-password">Password</label>
            <div className="auth-password-wrap">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="input"
                placeholder="Your password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            id="login-submit"
            type="submit"
            className="btn btn-primary auth-submit"
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account? <Link to="/register" className="auth-link">Sign up</Link></p>
        </div>

      </div>
    </div>
  );
}
