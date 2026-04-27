import { useRef } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import './CategoryFilter.css';

const CATEGORIES = [
  { label: 'All', icon: '🌍' },
  { label: 'Beach', icon: '🏖️' },
  { label: 'Mountain', icon: '🏔️' },
  { label: 'City', icon: '🏙️' },
  { label: 'Cabin', icon: '🌲' },
  { label: 'Countryside', icon: '🌿' },
  { label: 'Camping', icon: '🏕️' },
  { label: 'Luxury', icon: '💎' },
  { label: 'Desert', icon: '🏜️' },
  { label: 'Tropical', icon: '🏝️' },
  { label: 'Historical', icon: '🏛️' },
  { label: 'Lakefront', icon: '🏞️' },
  { label: 'Arctic', icon: '🧊' },
];

export default function CategoryFilter({ selected, onSelect }) {
  const scrollRef = useRef(null);

  const scroll = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 200, behavior: 'smooth' });
  };

  return (
    <div className="category-filter">
      <button className="category-filter__arrow category-filter__arrow--left" onClick={() => scroll(-1)} aria-label="Scroll left">
        <FiChevronLeft size={18} />
      </button>
      <div className="category-filter__list" ref={scrollRef}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.label}
            className={`category-filter__item ${selected === (cat.label === 'All' ? '' : cat.label) ? 'category-filter__item--active' : ''}`}
            onClick={() => onSelect(cat.label === 'All' ? '' : cat.label)}
            id={`category-${cat.label.toLowerCase()}`}
          >
            <span className="category-filter__icon">{cat.icon}</span>
            <span className="category-filter__label">{cat.label}</span>
          </button>
        ))}
      </div>
      <button className="category-filter__arrow category-filter__arrow--right" onClick={() => scroll(1)} aria-label="Scroll right">
        <FiChevronRight size={18} />
      </button>
    </div>
  );
}
