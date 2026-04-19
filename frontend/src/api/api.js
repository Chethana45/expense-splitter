import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const registerUser = (payload) => api.post('/auth/register', payload);
export const loginUser = (payload) => api.post('/auth/login', payload);
export const getMe = () => api.get('/auth/me');

export const createGroup = (payload) => api.post('/groups/create', payload);
export const fetchGroups = () => api.get('/groups');
export const fetchGroup = (groupId) => api.get(`/groups/${groupId}`);

export const addExpense = (payload) => api.post('/expenses/add', payload);
export const fetchGroupExpenses = (groupId) => api.get(`/expenses/${groupId}`);

export default api;
