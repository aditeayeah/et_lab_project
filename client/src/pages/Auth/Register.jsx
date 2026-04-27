/**
 * Register Page
 * -------------
 * - Collects name, email, password, and role (guest or host)
 * - Calls register() from AuthContext
 * - AuthContext sends POST /api/auth/register to the Express backend
 * - The backend hashes the password with bcrypt, saves the user to MongoDB,
 *   and returns a JWT token
 * - On success: token is stored in localStorage, user is redirected
 */

import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import './Auth.css';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Pre-select "host" if user came from "Become a Host" link
  const defaultRole = searchParams.get('role') === 'host' ? 'host' : 'guest';

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: defaultRole,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const sanitizedName = form.name.trim();
    const sanitizedEmail = form.email.trim().toLowerCase();
    const sanitizedPassword = form.password.trim();

    // Client-side validation before hitting the server
    if (!sanitizedName || !sanitizedEmail || !sanitizedPassword) {
      setError('Please fill in all fields.');
      return;
    }
    if (sanitizedPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      // register() calls POST /api/auth/register
      const user = await register(sanitizedName, sanitizedEmail, sanitizedPassword, form.role);

      // Hosts land on the dashboard, guests go home
      navigate(user.role === 'host' ? '/dashboard' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        {/* Logo */}
        <div className="auth-card__logo">SN</div>
        <h1 className="auth-card__title">Create account</h1>
        <p className="auth-card__sub">Join StayBnb and start exploring India</p>

        {/* Role selector — Guest or Host */}
        <div className="auth-role-toggle">
          <button
            type="button"
            className={`auth-role-btn ${form.role === 'guest' ? 'auth-role-btn--active' : ''}`}
            onClick={() => setForm((f) => ({ ...f, role: 'guest' }))}
          >
            Guest
          </button>
          <button
            type="button"
            className={`auth-role-btn ${form.role === 'host' ? 'auth-role-btn--active' : ''}`}
            onClick={() => setForm((f) => ({ ...f, role: 'host' }))}
          >
            Host
          </button>
        </div>

        {/* Inline error message */}
        {error && <div className="auth-error" style={{ marginBottom: 12 }}>{error}</div>}

        {/* Registration form */}
        <form className="auth-form" onSubmit={handleSubmit}>

          {/* Full Name */}
          <div className="input-group">
            <label className="input-label" htmlFor="register-name">Full Name</label>
            <input
              id="register-name"
              type="text"
              className="input"
              placeholder="Aditya Prasad"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>

          {/* Email */}
          <div className="input-group">
            <label className="input-label" htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              autoComplete="email"
              required
            />
          </div>

          {/* Password */}
          <div className="input-group">
            <label className="input-label" htmlFor="register-password">Password</label>
            <div className="auth-password-wrap">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                className="input"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                required
              />
              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            id="register-submit"
            type="submit"
            className="btn btn-primary auth-submit"
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        {/* Navigation link */}
        <div className="auth-footer">
          <p>Already have an account? <Link to="/login" className="auth-link">Sign in</Link></p>
        </div>

      </div>
    </div>
  );
}
