import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createListing } from '../../api/listing.api.js';
import toast from 'react-hot-toast';
import { FiUpload, FiX, FiMapPin } from 'react-icons/fi';
import './CreateListing.css';

const CATEGORIES = ['Beach', 'Mountain', 'City', 'Cabin', 'Countryside', 'Camping', 'Luxury', 'Desert', 'Tropical', 'Historical', 'Lakefront', 'Arctic'];
const AMENITIES_LIST = ['WiFi', 'Pool', 'Kitchen', 'Air conditioning', 'Free parking', 'BBQ grill', 'Ocean view', 'Fireplace', 'Hot tub', 'Mountain view', 'Sauna', 'Gym', 'Washer', 'Dryer', 'Workspace', 'TV', 'Breakfast included'];

const STEPS = ['Basics', 'Location', 'Details', 'Amenities', 'Photos'];

export default function CreateListing() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const [form, setForm] = useState({
    title: '', description: '', category: 'Beach',
    pricePerNight: '', maxGuests: 1, bedrooms: 1, beds: 1, bathrooms: 1,
    address: '', city: '', state: '', country: '', lat: '', lng: '',
    amenities: [],
  });

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const toggleAmenity = (a) => {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a)
        ? f.amenities.filter((x) => x !== a)
        : [...f.amenities, a],
    }));
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    const newFiles = [...imageFiles, ...files].slice(0, 10);
    setImageFiles(newFiles);
    setImagePreviews(newFiles.map((f) => URL.createObjectURL(f)));
  };

  const removeImage = (idx) => {
    const files = imageFiles.filter((_, i) => i !== idx);
    setImageFiles(files);
    setImagePreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const handleSubmit = async () => {
    if (!form.title || !form.description || !form.pricePerNight || !form.city || !form.country) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'amenities') fd.append(k, JSON.stringify(v));
        else if (k === 'address' || k === 'city' || k === 'state' || k === 'country' || k === 'lat' || k === 'lng') {
          // Will be grouped into location
        } else fd.append(k, v);
      });
      fd.append('location', JSON.stringify({
        address: form.address, city: form.city, state: form.state,
        country: form.country, lat: Number(form.lat) || 0, lng: Number(form.lng) || 0,
      }));
      imageFiles.forEach((f) => fd.append('images', f));

      const { data } = await createListing(fd);
      toast.success('🎉 Listing created!');
      navigate(`/listings/${data.listing._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  const canNext = () => {
    if (step === 0) return form.title && form.description && form.category;
    if (step === 1) return form.city && form.country;
    if (step === 2) return form.pricePerNight > 0;
    return true;
  };

  return (
    <main className="page-content">
      <div className="container create-listing">
        <h1 className="section-title" style={{ marginBottom: 'var(--gap-xl)' }}>Create New Listing 🏠</h1>

        {/* Progress */}
        <div className="create-progress">
          {STEPS.map((s, i) => (
            <div key={s} className={`create-progress__step ${i <= step ? 'create-progress__step--done' : ''} ${i === step ? 'create-progress__step--active' : ''}`}>
              <div className="create-progress__dot">{i < step ? '✓' : i + 1}</div>
              <span>{s}</span>
            </div>
          ))}
        </div>

        <div className="create-form card">
          {/* Step 0: Basics */}
          {step === 0 && (
            <div className="create-step">
              <h2 className="create-step__title">Tell us about your place</h2>
              <div className="input-group">
                <label className="input-label">Listing title *</label>
                <input className="input" placeholder="e.g. Cozy Haveli in Jaipur" value={form.title} onChange={(e) => set('title', e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Description *</label>
                <textarea className="input" rows={5} placeholder="Describe your place..." value={form.description} onChange={(e) => set('description', e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Category</label>
                <div className="category-picker">
                  {CATEGORIES.map((c) => (
                    <button key={c} type="button" className={`category-pick-btn ${form.category === c ? 'category-pick-btn--active' : ''}`} onClick={() => set('category', c)}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Location */}
          {step === 1 && (
            <div className="create-step">
              <h2 className="create-step__title"><FiMapPin /> Where is it?</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--gap-md)' }}>
                <div className="input-group" style={{ gridColumn: 'span 2' }}>
                  <label className="input-label">Street Address</label>
                  <input className="input" placeholder="123 Main St" value={form.address} onChange={(e) => set('address', e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">City *</label>
                  <input className="input" placeholder="e.g. Goa, Jaipur, Manali" value={form.city} onChange={(e) => set('city', e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">State / Region</label>
                  <input className="input" placeholder="e.g. Rajasthan, Goa, Kerala" value={form.state} onChange={(e) => set('state', e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Country *</label>
                  <input className="input" placeholder="India" value={form.country} onChange={(e) => set('country', e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Latitude (optional)</label>
                  <input className="input" placeholder="25.7617" type="number" value={form.lat} onChange={(e) => set('lat', e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Longitude (optional)</label>
                  <input className="input" placeholder="-80.1918" type="number" value={form.lng} onChange={(e) => set('lng', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <div className="create-step">
              <h2 className="create-step__title">Property details</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--gap-md)' }}>
                <div className="input-group">
                  <label className="input-label">Price per night (₹) *</label>
                  <input className="input" type="number" min="1" placeholder="5000" value={form.pricePerNight} onChange={(e) => set('pricePerNight', e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Max guests</label>
                  <input className="input" type="number" min="1" max="50" value={form.maxGuests} onChange={(e) => set('maxGuests', e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Bedrooms</label>
                  <input className="input" type="number" min="0" value={form.bedrooms} onChange={(e) => set('bedrooms', e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Beds</label>
                  <input className="input" type="number" min="1" value={form.beds} onChange={(e) => set('beds', e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Bathrooms</label>
                  <input className="input" type="number" min="0" step="0.5" value={form.bathrooms} onChange={(e) => set('bathrooms', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Amenities */}
          {step === 3 && (
            <div className="create-step">
              <h2 className="create-step__title">What amenities do you offer?</h2>
              <div className="amenities-picker">
                {AMENITIES_LIST.map((a) => (
                  <button key={a} type="button"
                    className={`amenity-btn ${form.amenities.includes(a) ? 'amenity-btn--active' : ''}`}
                    onClick={() => toggleAmenity(a)}
                  >
                    {form.amenities.includes(a) ? '✓ ' : ''}{a}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Photos */}
          {step === 4 && (
            <div className="create-step">
              <h2 className="create-step__title">Add photos</h2>
              <label className="image-upload-zone" htmlFor="listing-images">
                <FiUpload size={32} style={{ color: 'var(--brand)' }} />
                <p>Click to upload photos</p>
                <span>Up to 10 images, max 5MB each (JPEG, PNG, WebP)</span>
                <input id="listing-images" type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={handleImages} />
              </label>
              {imagePreviews.length > 0 && (
                <div className="image-preview-grid">
                  {imagePreviews.map((src, i) => (
                    <div key={i} className="image-preview-item">
                      <img src={src} alt={`Preview ${i + 1}`} />
                      <button className="image-preview-remove" onClick={() => removeImage(i)}><FiX size={14} /></button>
                      {i === 0 && <span className="image-preview-badge">Cover</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="create-nav">
            {step > 0 && (
              <button className="btn btn-ghost" onClick={() => setStep((s) => s - 1)}>Back</button>
            )}
            <div style={{ flex: 1 }} />
            {step < STEPS.length - 1 ? (
              <button className="btn btn-primary" disabled={!canNext()} onClick={() => setStep((s) => s + 1)}>
                Continue
              </button>
            ) : (
              <button className="btn btn-primary" disabled={loading} onClick={handleSubmit}>
                {loading ? 'Creating...' : 'Create Listing 🎉'}
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
