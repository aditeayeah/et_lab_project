import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const customIcon = new L.DivIcon({
  className: '',
  html: `<div style="
    background: linear-gradient(135deg, #ff385c, #e31c5f);
    color: #fff;
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 700;
    white-space: nowrap;
    box-shadow: 0 4px 16px rgba(255,56,92,0.4);
    border: 2px solid rgba(255,255,255,0.3);
    font-family: Inter, sans-serif;
  ">📍 Here</div>`,
  iconAnchor: [40, 20],
});

export default function MapView({ lat, lng, title, price }) {
  if (!lat || !lng) return null;
  const center = [lat, lng];

  const markerIcon = price
    ? new L.DivIcon({
        className: '',
        html: `<div style="
          background: linear-gradient(135deg, #ff385c, #e31c5f);
          color: #fff;
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
          box-shadow: 0 4px 16px rgba(255,56,92,0.4);
          border: 2px solid rgba(255,255,255,0.2);
          font-family: Inter, sans-serif;
        ">₹${Number(price).toLocaleString('en-IN')}</div>`,
        iconAnchor: [30, 16],
      })
    : customIcon;

  return (
    <div style={{ borderRadius: 'var(--r-lg)', overflow: 'hidden', height: 340, border: '1px solid var(--glass-border)' }}>
      <MapContainer
        center={center}
        zoom={13}
        style={{ width: '100%', height: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        <Marker position={center} icon={markerIcon}>
          {title && <Popup>{title}</Popup>}
        </Marker>
      </MapContainer>
    </div>
  );
}
