import express from 'express';
import Booking from '../models/Booking.js';
import Listing from '../models/Listing.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// POST /api/bookings — create booking
router.post('/', protect, async (req, res, next) => {
  try {
    const { listingId, checkIn, checkOut, guests, specialRequests } = req.body;

    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ message: 'Listing not found.' });

    // Check guests
    if (guests > listing.maxGuests) {
      return res.status(400).json({
        message: `This listing accommodates a maximum of ${listing.maxGuests} guests.`,
      });
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    if (checkInDate >= checkOutDate) {
      return res.status(400).json({ message: 'Check-out must be after check-in.' });
    }

    // Check for conflicting bookings
    const conflict = await Booking.findOne({
      listing: listingId,
      status: { $in: ['pending', 'confirmed'] },
      $or: [
        { checkIn: { $lt: checkOutDate }, checkOut: { $gt: checkInDate } },
      ],
    });
    if (conflict) {
      return res.status(409).json({ message: 'These dates are already booked.' });
    }

    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const cleaningFee = 50;
    const serviceFee = Math.round(listing.pricePerNight * nights * 0.12);
    const totalPrice = listing.pricePerNight * nights + cleaningFee + serviceFee;

    const booking = await Booking.create({
      listing: listingId,
      guest: req.user._id,
      host: listing.host,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests,
      nights,
      pricePerNight: listing.pricePerNight,
      cleaningFee,
      serviceFee,
      totalPrice,
      specialRequests: specialRequests || '',
    });

    await booking.populate([
      { path: 'listing', select: 'title images location pricePerNight' },
      { path: 'guest', select: 'name email avatar' },
    ]);

    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/my-trips — guest's bookings
router.get('/my-trips', protect, async (req, res, next) => {
  try {
    const bookings = await Booking.find({ guest: req.user._id })
      .populate('listing', 'title images location pricePerNight avgRating')
      .populate('host', 'name avatar')
      .sort('-createdAt');
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/my-reservations — host's incoming bookings
router.get('/my-reservations', protect, async (req, res, next) => {
  try {
    const bookings = await Booking.find({ host: req.user._id })
      .populate('listing', 'title images location')
      .populate('guest', 'name avatar email')
      .sort('-createdAt');
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/booked-dates/:listingId — get unavailable dates
router.get('/booked-dates/:listingId', async (req, res, next) => {
  try {
    const bookings = await Booking.find({
      listing: req.params.listingId,
      status: { $in: ['pending', 'confirmed'] },
      checkOut: { $gte: new Date() },
    }).select('checkIn checkOut');
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/bookings/:id/cancel
router.patch('/:id/cancel', protect, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });

    const isOwner =
      booking.guest.toString() === req.user._id.toString() ||
      booking.host.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized.' });
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled.' });
    }

    booking.status = 'cancelled';
    await booking.save();
    res.json({ booking, message: 'Booking cancelled successfully.' });
  } catch (err) {
    next(err);
  }
});

export default router;
