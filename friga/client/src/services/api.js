import axios from 'axios';
import { STORAGE_KEYS } from '../utils/constants';

// Central Axios instance — base URL from env, never hardcoded
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request interceptor ─────────────────────────────────────────────────────
// Attach JWT to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.JWT);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor ────────────────────────────────────────────────────
// Clear auth and redirect to login on 401 Unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(STORAGE_KEYS.JWT);
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth ────────────────────────────────────────────────────────────────────

/**
 * Register a new user with name, email, and password.
 * @param {{ name: string, email: string, password: string }} userData
 */
export const registerUser = async (userData) => {
  const response = await api.post('/api/auth/register', userData);
  return response.data; // { token, user }
};

/**
 * Log in a user with email and password.
 * @param {{ email: string, password: string }} credentials
 */
export const loginUser = async (credentials) => {
  const response = await api.post('/api/auth/login', credentials);
  return response.data; // { token, user }
};

/**
 * Exchange Google credential (ID token) for application JWT.
 * @param {string} credential - Google ID token from GSI
 */
export const googleAuth = async (credential) => {
  const response = await api.post('/api/auth/google', { credential });
  return response.data; // { token, user }
};

/**
 * Validate the stored JWT and return the current user.
 */
export const getCurrentUser = async () => {
  const response = await api.get('/api/auth/me');
  return response.data; // { user }
};

// ── Tasks ───────────────────────────────────────────────────────────────────

/**
 * Fetch all tasks for the authenticated user.
 */
export const getTasks = async () => {
  const response = await api.get('/api/tasks');
  return response.data.tasks ?? response.data; // normalized array of tasks
};

/**
 * Create a new task.
 * @param {{ title: string, description?: string, status: string }} taskData
 */
export const createTask = async (taskData) => {
  const response = await api.post('/api/tasks', taskData);
  return response.data.task ?? response.data; // normalized created task object
};

/**
 * Update the status of an existing task.
 * @param {string} taskId
 * @param {string} status - must be one of TASK_STATUS_LIST
 */
export const updateTaskStatus = async (taskId, status) => {
  const response = await api.patch(`/api/tasks/${taskId}/status`, { status });
  return response.data.task ?? response.data; // normalized updated task object
};

export default api;
