import axiosInstance from './axios.js';

export const getUser = (id) => axiosInstance.get(`/api/users/${id}`);
export const updateProfile = (formData) =>
  axiosInstance.put('/api/users/me', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const toggleWishlist = (listingId) => axiosInstance.post(`/api/users/wishlist/${listingId}`);
export const getMyWishlist = () => axiosInstance.get('/api/users/me/wishlist');
export const getHostStats = () => axiosInstance.get('/api/users/host/stats');
