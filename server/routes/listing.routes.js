import express from 'express';
import Listing from '../models/Listing.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// GET /api/listings — browse with filters
router.get('/', async (req, res, next) => {
  try {
    const {
      city,
      category,
      minPrice,
      maxPrice,
      guests,
      page = 1,
      limit = 12,
      sort = '-createdAt',
    } = req.query;

    const filter = { isActive: true };
    if (city) filter['location.city'] = { $regex: city, $options: 'i' };
    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.pricePerNight = {};
      if (minPrice) filter.pricePerNight.$gte = Number(minPrice);
      if (maxPrice) filter.pricePerNight.$lte = Number(maxPrice);
    }
    if (guests) filter.maxGuests = { $gte: Number(guests) };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Listing.countDocuments(filter);
    const listings = await Listing.find(filter)
      .populate('host', 'name avatar')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      listings,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/listings/:id — single listing
router.get('/:id', async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).populate(
      'host',
      'name avatar bio joinedAt'
    );
    if (!listing) return res.status(404).json({ message: 'Listing not found.' });
    res.json({ listing });
  } catch (err) {
    next(err);
  }
});

// POST /api/listings — create (hosts only)
router.post(
  '/',
  protect,
  restrictTo('host', 'admin'),
  upload.array('images', 10),
  async (req, res, next) => {
    try {
      const body = { ...req.body, host: req.user._id };

      // Handle uploaded files
      if (req.files && req.files.length > 0) {
        body.images = req.files.map(
          (f) => `${req.protocol}://${req.get('host')}/uploads/${f.filename}`
        );
      } else if (req.body.images) {
        // Accept image URLs directly
        body.images = Array.isArray(req.body.images)
          ? req.body.images
          : [req.body.images];
      }

      // Parse location if sent as JSON string
      if (typeof body.location === 'string') {
        body.location = JSON.parse(body.location);
      }
      if (typeof body.amenities === 'string') {
        body.amenities = JSON.parse(body.amenities);
      }

      const listing = await Listing.create(body);
      res.status(201).json({ listing });
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/listings/:id — update (owner or admin)
router.put(
  '/:id',
  protect,
  upload.array('images', 10),
  async (req, res, next) => {
    try {
      const listing = await Listing.findById(req.params.id);
      if (!listing) return res.status(404).json({ message: 'Listing not found.' });
      if (
        listing.host.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({ message: 'Not authorized.' });
      }

      const body = { ...req.body };
      if (req.files && req.files.length > 0) {
        body.images = req.files.map(
          (f) => `${req.protocol}://${req.get('host')}/uploads/${f.filename}`
        );
      }
      if (typeof body.location === 'string') body.location = JSON.parse(body.location);
      if (typeof body.amenities === 'string') body.amenities = JSON.parse(body.amenities);

      const updated = await Listing.findByIdAndUpdate(req.params.id, body, {
        new: true,
        runValidators: true,
      });
      res.json({ listing: updated });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/listings/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found.' });
    if (
      listing.host.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized.' });
    }
    await listing.deleteOne();
    res.json({ message: 'Listing deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/listings/host/my-listings
router.get('/host/my-listings', protect, restrictTo('host', 'admin'), async (req, res, next) => {
  try {
    const listings = await Listing.find({ host: req.user._id }).sort('-createdAt');
    res.json({ listings });
  } catch (err) {
    next(err);
  }
});

export default router;
