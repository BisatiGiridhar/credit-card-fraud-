// API client configuration using axios
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/admin') {
        window.location.href = '/admin';
      }
    }
    return Promise.reject(error);
  }
);

// ─── API Methods ─────────────────────────────────────────────────────────────

// Prediction
export const predictTransaction = (data) => api.post('/predict', data);
export const predictBatch = (formData) =>
  api.post('/predict/batch', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

// Model
export const getModelInfo = () => api.get('/model-info');

// History
export const getHistory = (params) => api.get('/history', { params });
export const deleteRecord = (id) => api.delete(`/history/${id}`);
export const clearHistory = () => api.delete('/history');
export const exportHistoryCSV = () =>
  api.get('/history/export/csv', { responseType: 'blob' });
export const exportHistoryPDF = () =>
  api.get('/history/export/pdf', { responseType: 'blob' });

// Stats (public)
export const getPublicStats = () => api.get('/admin/stats/public');

// Auth
export const login = (credentials) => api.post('/auth/login', credentials);

// Admin
export const getAdminStats = () => api.get('/admin/stats');
export const triggerTraining = () => api.post('/train');
export const getTrainingStatus = () => api.get('/train/status');

// Health
export const healthCheck = () => api.get('/health');

export default api;
