import axiosInstance from './axiosInstance';

export const getAccounts = (userId) => axiosInstance.get(`/api/accounts/user/${userId}`);
export const getAccount = (accountNumber) => axiosInstance.get(`/api/accounts/${accountNumber}`);
export const getBalance = (accountNumber) => axiosInstance.get(`/api/accounts/${accountNumber}/balance`);
export const createAccount = (data) => axiosInstance.post('/api/accounts', data);
export const deposit = (accountNumber, data) => axiosInstance.put(`/api/accounts/${accountNumber}/deposit`, data);
export const withdraw = (accountNumber, data) => axiosInstance.put(`/api/accounts/${accountNumber}/withdraw`, data);
export const updateStatus = (accountNumber, data) => axiosInstance.put(`/api/accounts/${accountNumber}/status`, data);
