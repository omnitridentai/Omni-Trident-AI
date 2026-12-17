import axios from 'axios';
import { serializeTenderDates } from '../utils/tenderDates';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 responses globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = import.meta.env.MODE === 'github-pages'
        ? `${import.meta.env.BASE_URL}#/login` : '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  getFinanceAccount: () => api.get('/auth/finance-account'),
  saveFinanceAccount: (data) => api.put('/auth/finance-account', data),
  adminLogin: (data) => api.post('/auth/admin/login', data),
  vendorLogin: (data) => api.post('/auth/vendor/login', data),
  vendorRegister: (data) => api.post('/auth/vendor/register', data),
  sendOtp: (email) => api.post('/auth/vendor/send-otp', { email }),
  verifyOtp: (email, code) => api.post('/auth/vendor/verify-otp', { email, code }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

// ─── Vendors ─────────────────────────────────────────────────────────────────
export const vendorAPI = {
  getPayments: (params) => api.get('/vendors/payments', { params }),
  getPayment: (id) => api.get(`/vendors/payments/${id}`),
  reviewPayment: (id, data) => api.patch(`/vendors/${id}/payment-review`, data),
  getAll: (params) => api.get('/vendors', { params }),
  getById: (id) => api.get(`/vendors/${id}`),
  getMyProfile: () => api.get('/vendors/me'),
  getDocument: (id, key) => api.get(`/vendors/${id}/documents/${key}`, { responseType: 'blob' }),
  updateProfile: (id, data) => api.put(`/vendors/${id}`, data),
  updateStatus: (id, data) => api.patch(`/vendors/${id}/status`, data),
  deleteVendor: (id, confirmationCompanyName) => api.delete(`/vendors/${id}`, { data: { confirmationCompanyName } }),
};

// ─── Tenders ─────────────────────────────────────────────────────────────────
export const tenderAPI = {
  getAll: (params) => api.get('/tenders', { params }),
  getById: (id) => api.get(`/tenders/${id}`),
  create: (data) => api.post('/tenders', serializeTenderDates(data)),
  update: (id, data) => api.put(`/tenders/${id}`, serializeTenderDates(data)),
  delete: (id) => api.delete(`/tenders/${id}`),
  publish: (id) => api.patch(`/tenders/${id}/publish`),
  close: (id) => api.patch(`/tenders/${id}/close`),
  cancel: (id) => api.patch(`/tenders/${id}/cancel`),
  getAdminStats: () => api.get('/tenders/stats'),
  getVendorStats: () => api.get('/tenders/vendor-stats'),
  getRecentActivity: () => api.get('/tenders/activity'),
};

// ─── Bids ─────────────────────────────────────────────────────────────────────
export const bidAPI = {
  submit: (tenderId, data) => api.post(`/tenders/${tenderId}/bids`, data),
  getForTender: (tenderId) => api.get(`/tenders/${tenderId}/bids`),
  getMyBids: (params) => api.get('/bids/my', { params }),
  getById: (id) => api.get(`/bids/${id}`),
  update: (id, data) => api.put(`/bids/${id}`, data),
};

// ─── Awards ───────────────────────────────────────────────────────────────────
export const awardAPI = {
  award: (tenderId, data) => api.post(`/tenders/${tenderId}/award`, data),
  getForTender: (tenderId) => api.get(`/tenders/${tenderId}/award`),
  getAll: (params) => api.get('/awards', { params }),
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

export default api;
