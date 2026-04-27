import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      minlength: [10, 'Comment must be at least 10 characters'],
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
  },
  { timestamps: true }
);

// One review per booking
reviewSchema.index({ booking: 1 }, { unique: true });

// Update listing avgRating after review save
reviewSchema.post('save', async function () {
  const Listing = mongoose.model('Listing');
  const stats = await mongoose.model('Review').aggregate([
    { $match: { listing: this.listing } },
    {
      $group: {
        _id: '$listing',
        avgRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);
  if (stats.length > 0) {
    await Listing.findByIdAndUpdate(this.listing, {
      avgRating: Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].reviewCount,
    });
  }
});

// Update on delete
reviewSchema.post('findOneAndDelete', async function (doc) {
  if (!doc) return;
  const Listing = mongoose.model('Listing');
  const stats = await mongoose.model('Review').aggregate([
    { $match: { listing: doc.listing } },
    {
      $group: {
        _id: '$listing',
        avgRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);
  if (stats.length > 0) {
    await Listing.findByIdAndUpdate(doc.listing, {
      avgRating: Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].reviewCount,
    });
  } else {
    await Listing.findByIdAndUpdate(doc.listing, { avgRating: 0, reviewCount: 0 });
  }
});

const Review = mongoose.model('Review', reviewSchema);
export default Review;
