import express from 'express';
import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// POST /api/reviews — create review
router.post('/', protect, async (req, res, next) => {
  try {
    const { bookingId, rating, comment } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });

    if (booking.guest.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the guest can leave a review.' });
    }

    // Check if review already exists
    const existing = await Review.findOne({ booking: bookingId });
    if (existing) {
      return res.status(409).json({ message: 'You have already reviewed this stay.' });
    }

    const review = await Review.create({
      listing: booking.listing,
      author: req.user._id,
      booking: bookingId,
      rating,
      comment,
    });

    // Mark booking as completed
    booking.status = 'completed';
    await booking.save();

    await review.populate('author', 'name avatar');
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

// GET /api/reviews/listing/:id — reviews for a listing
router.get('/listing/:id', async (req, res, next) => {
  try {
    const reviews = await Review.find({ listing: req.params.id })
      .populate('author', 'name avatar joinedAt')
      .sort('-createdAt');
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/reviews/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found.' });
    if (
      review.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized.' });
    }
    await review.deleteOne();
    res.json({ message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
