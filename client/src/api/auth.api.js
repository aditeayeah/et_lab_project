import axiosInstance from './axios.js';
export const loginUser = (email, password) => axiosInstance.post('/api/auth/login', { email, password });
export const registerUser = (name, email, password, role) => axiosInstance.post('/api/auth/register', { name, email, password, role });
export const logoutUser = () => axiosInstance.post('/api/auth/logout');
export const getMe = () => axiosInstance.get('/api/auth/me');
