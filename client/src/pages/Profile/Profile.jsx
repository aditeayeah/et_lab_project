import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { updateProfile } from '../../api/user.api.js';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiEdit2, FiCamera } from 'react-icons/fi';
import { format } from 'date-fns';
import './Profile.css';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: '', bio: '', role: '' });
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', bio: user.bio || '', role: user.role || 'guest' });
      setPreview(user.avatar || '');
    }
  }, [user]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('bio', form.bio);
      fd.append('role', form.role);
      if (avatar) fd.append('avatar', avatar);
      const { data } = await updateProfile(fd);
      updateUser(data.user);
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <main className="page-content">
      <div className="container profile-page">
        <div className="profile-card card">
          {/* Avatar */}
          <div className="profile-card__avatar-wrap">
            {preview ? (
              <img src={preview} alt={user.name} className="profile-card__avatar" />
            ) : (
              <div className="avatar-placeholder" style={{ width: 100, height: 100, fontSize: 36 }}>
                {user.name?.[0]?.toUpperCase()}
              </div>
            )}
            {editing && (
              <label className="profile-card__avatar-edit" htmlFor="avatar-upload">
                <FiCamera size={16} />
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleAvatarChange}
                />
              </label>
            )}
          </div>

          {!editing ? (
            <>
              <h1 className="profile-card__name">{user.name}</h1>
              <p className="profile-card__email"><FiMail size={14} /> {user.email}</p>
              <div className="profile-card__badges">
                <span className="badge badge-brand">{user.role}</span>
                <span className="badge" style={{ background: 'var(--glass)', color: 'var(--text-muted)', border: '1px solid var(--glass-border)' }}>
                  Joined {user.joinedAt ? format(new Date(user.joinedAt), 'MMMM yyyy') : ''}
                </span>
              </div>
              {user.bio && <p className="profile-card__bio">{user.bio}</p>}
              <button className="btn btn-ghost" onClick={() => setEditing(true)} style={{ marginTop: 'var(--gap-md)' }}>
                <FiEdit2 size={15} /> Edit Profile
              </button>
            </>
          ) : (
            <form className="profile-form" onSubmit={handleSubmit}>
              <div className="input-group">
                <label className="input-label"><FiUser size={12} /> Full Name</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Bio</label>
                <textarea
                  className="input"
                  rows={3}
                  placeholder="Tell us about yourself..."
                  value={form.bio}
                  onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                />
              </div>
              <div className="input-group">
                <label className="input-label">Account type</label>
                <select
                  className="input"
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                >
                  <option value="guest">Guest</option>
                  <option value="host">Host</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 'var(--gap-sm)' }}>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
