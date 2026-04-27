import axiosInstance from './axios.js';

export const createReview = (data) => axiosInstance.post('/api/reviews', data);
export const getListingReviews = (listingId) => axiosInstance.get(`/api/reviews/listing/${listingId}`);
export const deleteReview = (id) => axiosInstance.delete(`/api/reviews/${id}`);
