import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me')
};

// Tasks API
export const tasksAPI = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.assignedTo) params.append('assignedTo', filters.assignedTo);
    return api.get(`/tasks?${params.toString()}`);
  },
  getById: (id) => api.get(`/tasks/${id}`),
  create: (taskData, files = []) => {
    const formData = new FormData();
    Object.keys(taskData).forEach(key => {
      formData.append(key, taskData[key]);
    });
    files.forEach(file => {
      formData.append('attachments', file);
    });
    return api.post('/tasks', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  update: (id, taskData, files = []) => {
    const formData = new FormData();
    Object.keys(taskData).forEach(key => {
      formData.append(key, taskData[key]);
    });
    files.forEach(file => {
      formData.append('attachments', file);
    });
    return api.put(`/tasks/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  delete: (id) => api.delete(`/tasks/${id}`),
  assign: (id, userId) => api.post(`/tasks/${id}/assign`, { assignedTo: userId }),
  downloadAttachment: (taskId, publicId) => {
    // Cloudinary URLs are directly accessible, but we can use the API endpoint for access control
    return api.get(`/tasks/${taskId}/attachments/${publicId}`);
  },
  deleteAttachment: (taskId, publicId) => {
    return api.delete(`/tasks/${taskId}/attachments/${publicId}`);
  }
};

// Users API (Admin only)
export const usersAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, userData) => api.put(`/users/${id}`, userData),
  delete: (id) => api.delete(`/users/${id}`)
};

export default api;

