import axiosInstance from './axiosInstance';

export const register = (data) => axiosInstance.post('/api/auth/register', data);
export const login = (data) => axiosInstance.post('/api/auth/login', data);
export const refreshToken = (data) => axiosInstance.post('/api/auth/refresh', data);
export const logout = (data) => axiosInstance.post('/api/auth/logout', data);
