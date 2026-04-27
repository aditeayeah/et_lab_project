import { useState } from 'react';
import { FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import './ImageGallery.css';

export default function ImageGallery({ images, title }) {
  const [lightbox, setLightbox] = useState(null); // index of open image

  if (!images?.length) return null;

  const prev = () => setLightbox((i) => (i - 1 + images.length) % images.length);
  const next = () => setLightbox((i) => (i + 1) % images.length);

  return (
    <>
      <div className={`gallery gallery--${Math.min(images.length, 5)}`}>
        {images.slice(0, 5).map((src, idx) => (
          <div
            key={idx}
            className={`gallery__item gallery__item--${idx}`}
            onClick={() => setLightbox(idx)}
          >
            <img
              src={src}
              alt={`${title} photo ${idx + 1}`}
              className="gallery__img"
              loading="lazy"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800&q=80';
              }}
            />
            {idx === 4 && images.length > 5 && (
              <div className="gallery__more">+{images.length - 5} more</div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {lightbox !== null && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <button className="lightbox__close" onClick={() => setLightbox(null)}>
            <FiX size={24} />
          </button>
          <button
            className="lightbox__nav lightbox__nav--prev"
            onClick={(e) => { e.stopPropagation(); prev(); }}
          >
            <FiChevronLeft size={28} />
          </button>
          <img
            src={images[lightbox]}
            alt={`${title} ${lightbox + 1}`}
            className="lightbox__img"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="lightbox__nav lightbox__nav--next"
            onClick={(e) => { e.stopPropagation(); next(); }}
          >
            <FiChevronRight size={28} />
          </button>
          <div className="lightbox__counter">{lightbox + 1} / {images.length}</div>
        </div>
      )}
    </>
  );
}
