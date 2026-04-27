import { useState } from 'react';
import DatePicker from 'react-datepicker';
import { addDays, differenceInCalendarDays } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { FiMinus, FiPlus, FiCalendar, FiUsers } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext.jsx';
import { createBooking } from '../../api/booking.api.js';
import toast from 'react-hot-toast';
import './BookingWidget.css';

export default function BookingWidget({ listing, bookedDates = [] }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [guests, setGuests] = useState(1);
  const [loading, setLoading] = useState(false);

  // Compute excluded dates
  const excludedDates = bookedDates.flatMap(({ checkIn: ci, checkOut: co }) => {
    const dates = [];
    let d = new Date(ci);
    while (d < new Date(co)) {
      dates.push(new Date(d));
      d = addDays(d, 1);
    }
    return dates;
  });

  const nights =
    checkIn && checkOut ? differenceInCalendarDays(checkOut, checkIn) : 0;
  const subtotal = nights * listing.pricePerNight;
  const cleaningFee = nights > 0 ? 500 : 0;
  const serviceFee = nights > 0 ? Math.round(subtotal * 0.12) : 0;
  const total = subtotal + cleaningFee + serviceFee;

  const handleReserve = async () => {
    if (!user) {
      toast.error('Please log in to make a reservation');
      navigate('/login');
      return;
    }
    if (!checkIn || !checkOut) {
      toast.error('Please select check-in and check-out dates');
      return;
    }
    if (nights < 1) {
      toast.error('Check-out must be at least 1 night after check-in');
      return;
    }

    setLoading(true);
    try {
      const { data } = await createBooking({
        listingId: listing._id,
        checkIn: checkIn.toISOString(),
        checkOut: checkOut.toISOString(),
        guests,
      });
      toast.success('🎉 Booking confirmed!');
      navigate('/trips');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="booking-widget card">
      <div className="booking-widget__price">
        <span className="booking-widget__amount">₹{listing.pricePerNight.toLocaleString('en-IN')}</span>
        <span className="booking-widget__per"> / night</span>
      </div>

      <div className="booking-widget__dates">
        <div className="booking-widget__date-field">
          <label className="input-label"><FiCalendar size={12} /> Check-in</label>
          <DatePicker
            selected={checkIn}
            onChange={(date) => {
              setCheckIn(date);
              if (checkOut && date >= checkOut) setCheckOut(null);
            }}
            selectsStart
            startDate={checkIn}
            endDate={checkOut}
            minDate={new Date()}
            excludeDates={excludedDates}
            placeholderText="Select date"
            className="input booking-widget__date-input"
            dateFormat="MMM d, yyyy"
            id="booking-checkin"
          />
        </div>
        <div className="booking-widget__date-divider" />
        <div className="booking-widget__date-field">
          <label className="input-label"><FiCalendar size={12} /> Check-out</label>
          <DatePicker
            selected={checkOut}
            onChange={setCheckOut}
            selectsEnd
            startDate={checkIn}
            endDate={checkOut}
            minDate={checkIn ? addDays(checkIn, 1) : addDays(new Date(), 1)}
            excludeDates={excludedDates}
            placeholderText="Select date"
            className="input booking-widget__date-input"
            dateFormat="MMM d, yyyy"
            disabled={!checkIn}
            id="booking-checkout"
          />
        </div>
      </div>

      <div className="booking-widget__guests">
        <label className="input-label"><FiUsers size={12} /> Guests</label>
        <div className="booking-widget__guests-ctrl">
          <button
            className="booking-widget__counter-btn"
            onClick={() => setGuests((g) => Math.max(1, g - 1))}
            disabled={guests <= 1}
          >
            <FiMinus size={14} />
          </button>
          <span className="booking-widget__guest-count">
            {guests} guest{guests !== 1 ? 's' : ''}
          </span>
          <button
            className="booking-widget__counter-btn"
            onClick={() => setGuests((g) => Math.min(listing.maxGuests, g + 1))}
            disabled={guests >= listing.maxGuests}
          >
            <FiPlus size={14} />
          </button>
        </div>
      </div>

      {nights > 0 && (
        <div className="booking-widget__breakdown">
          <div className="booking-widget__row">
            <span>₹{listing.pricePerNight.toLocaleString('en-IN')} × {nights} night{nights !== 1 ? 's' : ''}</span>
            <span>₹{subtotal.toLocaleString('en-IN')}</span>
          </div>
          <div className="booking-widget__row">
            <span>Cleaning fee</span>
            <span>₹{cleaningFee.toLocaleString('en-IN')}</span>
          </div>
          <div className="booking-widget__row">
            <span>Service fee</span>
            <span>₹{serviceFee.toLocaleString('en-IN')}</span>
          </div>
          <div className="divider" />
          <div className="booking-widget__row booking-widget__row--total">
            <strong>Total</strong>
            <strong>₹{total.toLocaleString('en-IN')}</strong>
          </div>
        </div>
      )}

      <button
        className="btn btn-primary booking-widget__reserve"
        onClick={handleReserve}
        disabled={loading || !checkIn || !checkOut}
        id="booking-reserve-btn"
      >
        {loading ? 'Reserving...' : nights > 0 ? `Reserve — ₹${total.toLocaleString('en-IN')}` : 'Reserve'}
      </button>

      <p className="booking-widget__note">You won't be charged yet</p>
    </div>
  );
}
