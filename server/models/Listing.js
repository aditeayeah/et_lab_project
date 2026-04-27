import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (v) => v.length <= 10,
        message: 'Cannot upload more than 10 images',
      },
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: [1, 'Price must be at least $1'],
    },
    location: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, default: '' },
      country: { type: String, required: true },
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amenities: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      enum: [
        'Beach',
        'Mountain',
        'City',
        'Cabin',
        'Countryside',
        'Camping',
        'Luxury',
        'Desert',
        'Tropical',
        'Historical',
        'Lakefront',
        'Arctic',
      ],
      required: true,
    },
    maxGuests: {
      type: Number,
      required: true,
      min: [1, 'Must accommodate at least 1 guest'],
    },
    bedrooms: { type: Number, default: 1 },
    beds: { type: Number, default: 1 },
    bathrooms: { type: Number, default: 1 },
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Index for search
listingSchema.index({ 'location.city': 'text', title: 'text', description: 'text' });
listingSchema.index({ 'location.city': 1, category: 1, pricePerNight: 1 });

const Listing = mongoose.model('Listing', listingSchema);
export default Listing;
