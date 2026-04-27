import axiosInstance from './axios.js';

export const createBooking = (data) => axiosInstance.post('/api/bookings', data);
export const getMyTrips = () => axiosInstance.get('/api/bookings/my-trips');
export const getMyReservations = () => axiosInstance.get('/api/bookings/my-reservations');
export const cancelBooking = (id) => axiosInstance.patch(`/api/bookings/${id}/cancel`);
export const getBookedDates = (listingId) => axiosInstance.get(`/api/bookings/booked-dates/${listingId}`);
