import express from 'express';
import User from '../models/User.js';
import Listing from '../models/Listing.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// GET /api/users/:id — public profile
router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(
      'name avatar bio role joinedAt createdAt'
    );
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/me — update profile
router.put('/me', protect, upload.single('avatar'), async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.name) updates.name = req.body.name;
    if (req.body.bio) updates.bio = req.body.bio;
    if (req.body.role && ['guest', 'host'].includes(req.body.role)) {
      updates.role = req.body.role;
    }
    if (req.file) {
      updates.avatar = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// POST /api/users/wishlist/:listingId — toggle wishlist
router.post('/wishlist/:listingId', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const listingId = req.params.listingId;

    const idx = user.wishlist.findIndex((id) => id.toString() === listingId);
    let action;
    if (idx === -1) {
      user.wishlist.push(listingId);
      action = 'added';
    } else {
      user.wishlist.splice(idx, 1);
      action = 'removed';
    }
    await user.save();
    res.json({ wishlist: user.wishlist, action });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/me/wishlist — get populated wishlist
router.get('/me/wishlist', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      select: 'title images pricePerNight avgRating reviewCount location category',
      populate: { path: 'host', select: 'name avatar' },
    });
    res.json({ wishlist: user.wishlist });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/host/stats — host dashboard stats
router.get('/host/stats', protect, async (req, res, next) => {
  try {
    const listings = await Listing.find({ host: req.user._id }).select('_id');
    const listingIds = listings.map((l) => l._id);

    const Booking = (await import('../models/Booking.js')).default;
    const [earnings, upcoming, total] = await Promise.all([
      Booking.aggregate([
        { $match: { host: req.user._id, status: { $in: ['confirmed', 'completed'] } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
      Booking.countDocuments({
        host: req.user._id,
        status: 'confirmed',
        checkIn: { $gte: new Date() },
      }),
      Booking.countDocuments({ host: req.user._id }),
    ]);

    res.json({
      totalListings: listings.length,
      totalEarnings: earnings[0]?.total || 0,
      upcomingBookings: upcoming,
      totalBookings: total,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
