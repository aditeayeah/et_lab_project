import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getListing, updateListing } from '../../api/listing.api.js';
import toast from 'react-hot-toast';
import { FiSave } from 'react-icons/fi';

const CATEGORIES = ['Beach', 'Mountain', 'City', 'Cabin', 'Countryside', 'Camping', 'Luxury', 'Desert', 'Tropical', 'Historical', 'Lakefront', 'Arctic'];
const AMENITIES_LIST = ['WiFi', 'Pool', 'Kitchen', 'Air conditioning', 'Free parking', 'BBQ grill', 'Ocean view', 'Fireplace', 'Hot tub', 'Mountain view', 'Sauna', 'Gym', 'Washer', 'Dryer', 'Workspace', 'TV', 'Breakfast included'];

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getListing(id);
        const l = data.listing;
        setForm({
          title: l.title || '',
          description: l.description || '',
          category: l.category || 'Beach',
          pricePerNight: l.pricePerNight || '',
          maxGuests: l.maxGuests || 1,
          bedrooms: l.bedrooms || 1,
          beds: l.beds || 1,
          bathrooms: l.bathrooms || 1,
          address: l.location?.address || '',
          city: l.location?.city || '',
          state: l.location?.state || '',
          country: l.location?.country || '',
          lat: l.location?.lat || '',
          lng: l.location?.lng || '',
          amenities: l.amenities || [],
          isActive: l.isActive !== false,
        });
      } catch {
        toast.error('Failed to load listing');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const toggleAmenity = (a) => {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'amenities') fd.append(k, JSON.stringify(v));
        else if (!['address', 'city', 'state', 'country', 'lat', 'lng'].includes(k)) fd.append(k, v);
      });
      fd.append('location', JSON.stringify({ address: form.address, city: form.city, state: form.state, country: form.country, lat: Number(form.lat) || 0, lng: Number(form.lng) || 0 }));
      await updateListing(id, fd);
      toast.success('Listing updated!');
      navigate(`/listings/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-center" style={{ minHeight: '100vh' }}><div className="spinner" /></div>;
  if (!form) return null;

  return (
    <main className="page-content">
      <div className="container" style={{ maxWidth: 720, paddingBottom: 'var(--gap-2xl)' }}>
        <h1 className="section-title" style={{ marginBottom: 'var(--gap-xl)' }}>Edit Listing ✏️</h1>
        <form className="card" style={{ padding: 'var(--gap-xl)', display: 'flex', flexDirection: 'column', gap: 'var(--gap-md)' }} onSubmit={handleSave}>
          <div className="input-group">
            <label className="input-label">Title</label>
            <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} required />
          </div>
          <div className="input-group">
            <label className="input-label">Description</label>
            <textarea className="input" rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div className="input-group">
            <label className="input-label">Category</label>
            <select className="input" value={form.category} onChange={(e) => set('category', e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--gap-md)' }}>
            <div className="input-group">
              <label className="input-label">Price per night (₹)</label>
              <input className="input" type="number" min="1" value={form.pricePerNight} onChange={(e) => set('pricePerNight', e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">Max guests</label>
              <input className="input" type="number" min="1" value={form.maxGuests} onChange={(e) => set('maxGuests', e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">City</label>
              <input className="input" value={form.city} onChange={(e) => set('city', e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">Country</label>
              <input className="input" value={form.country} onChange={(e) => set('country', e.target.value)} />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Amenities</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {AMENITIES_LIST.map((a) => (
                <button key={a} type="button"
                  style={{ padding: '8px 14px', borderRadius: 'var(--r-pill)', fontSize: 13, fontWeight: 600, border: '1px solid', transition: 'all 0.2s',
                    background: form.amenities.includes(a) ? 'var(--brand-glow)' : 'var(--glass)',
                    borderColor: form.amenities.includes(a) ? 'var(--brand)' : 'var(--glass-border)',
                    color: form.amenities.includes(a) ? 'var(--brand)' : 'var(--text-secondary)' }}
                  onClick={() => toggleAmenity(a)}>
                  {form.amenities.includes(a) ? '✓ ' : ''}{a}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--gap-sm)', justifyContent: 'flex-end', paddingTop: 'var(--gap-md)', borderTop: '1px solid var(--glass-border)' }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <FiSave size={15} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
