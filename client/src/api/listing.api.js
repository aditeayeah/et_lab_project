import axiosInstance from './axios.js';

export const getListings = (params) => axiosInstance.get('/api/listings', { params });
export const getListing = (id) => axiosInstance.get(`/api/listings/${id}`);
export const createListing = (formData) =>
  axiosInstance.post('/api/listings', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const updateListing = (id, formData) =>
  axiosInstance.put(`/api/listings/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteListing = (id) => axiosInstance.delete(`/api/listings/${id}`);
export const getMyListings = () => axiosInstance.get('/api/listings/host/my-listings');
