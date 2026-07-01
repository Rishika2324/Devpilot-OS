import axios from 'axios';

/**
 * Central axios instance. All API modules import this so interceptors
 * (auth token injection, error normalization) are applied uniformly.
 */
const apiClient = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

const TOKEN_KEY = 'devpilot_access_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Attach the JWT to every request if present.
apiClient.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Normalize errors and auto-logout on 401.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message || error.message || 'Something went wrong';

    if (status === 401 && tokenStore.get()) {
      tokenStore.clear();
      if (window.location.pathname !== '/login') window.location.href = '/login';
    }

    return Promise.reject({ status, message, details: error.response?.data?.details });
  }
);

export default apiClient;
