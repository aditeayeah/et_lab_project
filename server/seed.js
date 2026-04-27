/**
 * Seed script — populates MongoDB with India-based listings
 * Run: npm run seed
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Listing from './models/Listing.js';

dotenv.config();

const HOST = {
  name: 'Rahul Sharma',
  email: 'host@staybnb.com',
  password: 'password123',
  role: 'host',
  bio: 'Namaste! I am a passionate traveler and host who loves sharing the incredible diversity and beauty of India with guests from around the world.',
  avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&q=80',
};

const GUEST = {
  name: 'Priya Mehta',
  email: 'guest@staybnb.com',
  password: 'password123',
  role: 'guest',
  bio: 'Avid traveler exploring the beauty of India one stay at a time.',
  avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&q=80',
};

const SAMPLE_LISTINGS = [
  // ── 1. Goa Beach Villa ──────────────────────────────────────────────────────
  {
    title: 'Luxury Beachfront Villa in North Goa',
    description:
      'Wake up to the sound of waves at this stunning beachfront villa in Anjuna, North Goa. Features a private pool, lush tropical garden, open-air dining deck, and direct beach access. Perfect for couples and families seeking the quintessential Goan escape.',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80',
    ],
    pricePerNight: 18000,
    location: { address: 'Anjuna Beach Road', city: 'Goa', state: 'Goa', country: 'India', lat: 15.5736, lng: 73.7404 },
    category: 'Beach',
    amenities: ['WiFi', 'Pool', 'Kitchen', 'Air conditioning', 'Free parking', 'BBQ grill', 'Beach access'],
    maxGuests: 8, bedrooms: 4, beds: 5, bathrooms: 3,
  },

  // ── 2. Manali Mountain Cabin ────────────────────────────────────────────────
  {
    title: 'Cozy Pine Cabin in the Himalayas — Manali',
    description:
      'Nestled among towering deodar pines with panoramic Himalayan views, this charming cabin is your perfect winter escape. Enjoy a roaring wood fireplace, snow-dusted peaks, and direct access to Solang Valley ski slopes. A true mountain sanctuary.',
    images: [
      'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
      'https://images.unsplash.com/photo-1542718610-a1d656d1884c?w=800&q=80',
    ],
    pricePerNight: 6500,
    location: { address: 'Old Manali Village', city: 'Manali', state: 'Himachal Pradesh', country: 'India', lat: 32.2432, lng: 77.1892 },
    category: 'Mountain',
    amenities: ['WiFi', 'Fireplace', 'Kitchen', 'Mountain view', 'Ski storage', 'Bonfire area'],
    maxGuests: 6, bedrooms: 3, beds: 4, bathrooms: 2,
  },

  // ── 3. Jaipur Heritage Haveli ───────────────────────────────────────────────
  {
    title: 'Royal Heritage Haveli in the Pink City — Jaipur',
    description:
      'Experience royal Rajasthani grandeur in this meticulously restored 18th-century haveli just minutes from Hawa Mahal. Original frescoes, carved sandstone jharokhas, a rooftop terrace with Amber Fort views, and a private courtyard with a kund fountain.',
    images: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
      'https://images.unsplash.com/photo-1531804055935-76f44d7c3621?w=800&q=80',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe2fa?w=800&q=80',
    ],
    pricePerNight: 22000,
    location: { address: 'Tripolia Bazaar, Old City', city: 'Jaipur', state: 'Rajasthan', country: 'India', lat: 26.9255, lng: 75.8236 },
    category: 'Historical',
    amenities: ['WiFi', 'Rooftop terrace', 'Courtyard', 'Daily breakfast', 'Concierge', 'Heritage tour'],
    maxGuests: 12, bedrooms: 6, beds: 8, bathrooms: 5,
  },

  // ── 4. Udaipur Lake Palace ──────────────────────────────────────────────────
  {
    title: 'Lakefront Palace Suite — Udaipur, City of Lakes',
    description:
      'A magnificent lakefront palace suite overlooking the shimmering waters of Lake Pichola. Watch the sun set behind the Aravalli Hills from your private balcony as boat-lights flicker below. Opulent interiors with hand-painted murals and antique furnishings.',
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
      'https://images.unsplash.com/photo-1555993539-1732b0258235?w=800&q=80',
      'https://images.unsplash.com/photo-1501856374-5c64db6949cd?w=800&q=80',
    ],
    pricePerNight: 32000,
    location: { address: 'Lake Pichola Waterfront', city: 'Udaipur', state: 'Rajasthan', country: 'India', lat: 24.5772, lng: 73.6820 },
    category: 'Luxury',
    amenities: ['WiFi', 'Lake view', 'Private boat', 'Concierge', 'Spa access', 'Rooftop dining'],
    maxGuests: 4, bedrooms: 2, beds: 2, bathrooms: 2,
  },

  // ── 5. Alleppey Houseboat ───────────────────────────────────────────────────
  {
    title: 'Traditional Kettuvallam Houseboat — Alleppey Backwaters',
    description:
      'Drift through the famous Kerala backwaters aboard this lovingly restored traditional kettuvallam houseboat. Watch paddy fields, coconut groves, and village life glide by. Comes with a private chef serving authentic Kerala cuisine, and a sun deck for stargazing.',
    images: [
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
      'https://images.unsplash.com/photo-1540541338537-6e5b63fca5af?w=800&q=80',
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800&q=80',
    ],
    pricePerNight: 12000,
    location: { address: 'Vembanad Lake, Punnamada', city: 'Alappuzha', state: 'Kerala', country: 'India', lat: 9.4981, lng: 76.3388 },
    category: 'Lakefront',
    amenities: ['WiFi', 'Private chef', 'Backwater cruise', 'Breakfast included', 'Sun deck', 'Fishing gear'],
    maxGuests: 4, bedrooms: 2, beds: 2, bathrooms: 1,
  },

  // ── 6. Jaisalmer Desert Camp ────────────────────────────────────────────────
  {
    title: 'Luxury Desert Camp — Sam Sand Dunes, Jaisalmer',
    description:
      'Sleep under a canopy of stars in the golden dunes of the Thar Desert. This luxury tented camp features ornate Rajasthani decor, camel safari at dawn, folk music evenings around a bonfire, and a mesmerizing sea of sand stretching to the horizon.',
    images: [
      'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80',
      'https://images.unsplash.com/photo-1542401886-65d6c61db217?w=800&q=80',
      'https://images.unsplash.com/photo-1505765050516-f72dcac9c60e?w=800&q=80',
    ],
    pricePerNight: 8500,
    location: { address: 'Sam Sand Dunes', city: 'Jaisalmer', state: 'Rajasthan', country: 'India', lat: 26.8933, lng: 70.5694 },
    category: 'Desert',
    amenities: ['Camel safari', 'Stargazing', 'Traditional meals', 'Folk music', 'Bonfire', 'Jeep safari'],
    maxGuests: 4, bedrooms: 2, beds: 2, bathrooms: 1,
  },

  // ── 7. Munnar Tea Estate ────────────────────────────────────────────────────
  {
    title: 'Tea Estate Bungalow — Munnar, Kerala',
    description:
      'A colonial-era planter\'s bungalow set amidst rolling emerald tea gardens at 5,000 ft altitude in Munnar. Mist-covered mornings, guided tea-plucking walks, crackling fireplace evenings, and sweeping views of the Western Ghats. Pure serenity.',
    images: [
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80',
      'https://images.unsplash.com/photo-1523217582562-09d0def993a6?w=800&q=80',
      'https://images.unsplash.com/photo-1444919209253-cd8d0c7f9300?w=800&q=80',
    ],
    pricePerNight: 9500,
    location: { address: 'Pothamedu Viewpoint Road', city: 'Munnar', state: 'Kerala', country: 'India', lat: 10.0889, lng: 77.0595 },
    category: 'Countryside',
    amenities: ['WiFi', 'Tea garden walk', 'Fireplace', 'Cooking classes', 'Bird watching', 'Mountain view'],
    maxGuests: 8, bedrooms: 4, beds: 5, bathrooms: 3,
  },

  // ── 8. Mumbai City Apartment ────────────────────────────────────────────────
  {
    title: 'Chic High-Rise Apartment — Bandra, Mumbai',
    description:
      'Ultra-modern apartment in the heart of Bandra West — Mumbai\'s trendiest neighbourhood. Floor-to-ceiling windows with stunning Arabian Sea views, walking distance to Bandstand, Carter Road cafés, and top restaurants. A true urban retreat.',
    images: [
      'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&q=80',
      'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&q=80',
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80',
    ],
    pricePerNight: 7500,
    location: { address: 'Bandstand, Bandra West', city: 'Mumbai', state: 'Maharashtra', country: 'India', lat: 19.0596, lng: 72.8295 },
    category: 'City',
    amenities: ['WiFi', 'Air conditioning', 'Sea view', 'Gym access', 'Washer', 'Workspace'],
    maxGuests: 2, bedrooms: 1, beds: 1, bathrooms: 1,
  },

  // ── 9. Coorg Coffee Plantation ──────────────────────────────────────────────
  {
    title: 'Heritage Coffee Plantation Stay — Coorg',
    description:
      'Immerse yourself in the aromatic world of Coorg\'s legendary coffee and spice estates. This heritage bungalow offers guided plantation walks, Kodava home-cooked meals, river-side fishing, and absolute silence broken only by birdsong and the rustle of pepper vines.',
    images: [
      'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&q=80',
      'https://images.unsplash.com/photo-1537202108838-e7072bad1927?w=800&q=80',
      'https://images.unsplash.com/photo-1533274221104-0d0cfec9d8e1?w=800&q=80',
    ],
    pricePerNight: 7000,
    location: { address: 'Madikeri-Virajpet Road', city: 'Madikeri', state: 'Karnataka', country: 'India', lat: 12.4244, lng: 75.7382 },
    category: 'Countryside',
    amenities: ['WiFi', 'Plantation walk', 'Home-cooked meals', 'River fishing', 'Bird watching', 'Free parking'],
    maxGuests: 6, bedrooms: 3, beds: 3, bathrooms: 2,
  },

  // ── 10. Rishikesh Riverside Yoga Retreat ────────────────────────────────────
  {
    title: 'Riverside Yoga & Wellness Retreat — Rishikesh',
    description:
      'A tranquil retreat perched on the banks of the holy Ganges in Rishikesh — the yoga capital of the world. Sunrise meditation, Ayurvedic treatments, whitewater rafting, and evening Ganga aarti form the backdrop of your spiritual escape.',
    images: [
      'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80',
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80',
      'https://images.unsplash.com/photo-1548585744-5f34b69e88a2?w=800&q=80',
    ],
    pricePerNight: 5500,
    location: { address: 'Tapovan, Laxman Jhula Road', city: 'Rishikesh', state: 'Uttarakhand', country: 'India', lat: 30.1278, lng: 78.3192 },
    category: 'Mountain',
    amenities: ['WiFi', 'Yoga sessions', 'River view', 'Ayurvedic spa', 'Rafting', 'Meditation hall'],
    maxGuests: 4, bedrooms: 2, beds: 2, bathrooms: 2,
  },

  // ── 11. Andaman Beach Hut ───────────────────────────────────────────────────
  {
    title: 'Secluded Beach Hut — Havelock Island, Andamans',
    description:
      'Your own private paradise on one of Asia\'s most beautiful islands. This eco-friendly beach hut sits right on the soft white sands of Radhanagar Beach — voted one of the best beaches in Asia. Crystal-clear water, coral reefs, and absolute seclusion await.',
    images: [
      'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80',
      'https://images.unsplash.com/photo-1505916349660-8d91a99f28b5?w=800&q=80',
    ],
    pricePerNight: 11000,
    location: { address: 'Radhanagar Beach', city: 'Havelock Island', state: 'Andaman & Nicobar Islands', country: 'India', lat: 11.9742, lng: 92.9862 },
    category: 'Beach',
    amenities: ['Beach access', 'Snorkelling gear', 'Kayaks', 'Breakfast included', 'Stargazing', 'Scuba diving'],
    maxGuests: 2, bedrooms: 1, beds: 1, bathrooms: 1,
  },

  // ── 12. Shimla Colonial Cottage ─────────────────────────────────────────────
  {
    title: 'Colonial-Era Cottage — The Ridge, Shimla',
    description:
      'A lovingly preserved British-era stone cottage on the famous Shimla Ridge with unobstructed views of snow-capped Himalayan peaks. Original wooden floors, bay windows, a wood-burning hearth, and a wrap-around veranda for morning chai with the mountains.',
    images: [
      'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&q=80',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
    ],
    pricePerNight: 8000,
    location: { address: 'The Ridge, Cart Road', city: 'Shimla', state: 'Himachal Pradesh', country: 'India', lat: 31.1048, lng: 77.1734 },
    category: 'Historical',
    amenities: ['WiFi', 'Fireplace', 'Mountain view', 'Veranda', 'Kitchen', 'Free parking'],
    maxGuests: 6, bedrooms: 3, beds: 4, bathrooms: 2,
  },
];

const seed = async () => {
  await connectDB();
  try {
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Listing.deleteMany({});

    console.log('👤 Creating demo users...');
    const host = await User.create(HOST);
    await User.create(GUEST);

    console.log('🏠 Creating India listings...');
    const listings = SAMPLE_LISTINGS.map((l) => ({ ...l, host: host._id }));
    await Listing.insertMany(listings);

    console.log(`✅ Seed complete! Created 2 demo users and ${listings.length} India-based listings.`);
    console.log(`📧 Host login:  host@staybnb.com  / password123`);
    console.log(`📧 Guest login: guest@staybnb.com / password123`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
