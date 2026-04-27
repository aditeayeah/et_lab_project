import { FiStar } from 'react-icons/fi';
import { format } from 'date-fns';
import './ReviewCard.css';

export default function ReviewCard({ review }) {
  const { author, rating, comment, createdAt } = review;

  return (
    <article className="review-card">
      <div className="review-card__header">
        <div className="review-card__author">
          {author?.avatar ? (
            <img src={author.avatar} alt={author.name} className="avatar avatar-md" />
          ) : (
            <div className="avatar-placeholder avatar-md" style={{ fontSize: 15 }}>
              {author?.name?.[0]?.toUpperCase() || '?'}
            </div>
          )}
          <div>
            <p className="review-card__name">{author?.name || 'Anonymous'}</p>
            <p className="review-card__date">
              {createdAt ? format(new Date(createdAt), 'MMMM yyyy') : ''}
            </p>
          </div>
        </div>
        <div className="review-card__stars">
          {Array.from({ length: 5 }).map((_, i) => (
            <FiStar
              key={i}
              size={14}
              style={{
                fill: i < rating ? '#f59e0b' : 'none',
                color: i < rating ? '#f59e0b' : 'var(--text-muted)',
              }}
            />
          ))}
        </div>
      </div>
      <p className="review-card__comment">{comment}</p>
    </article>
  );
}
