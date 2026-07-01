import apiClient from './apiClient.js';

/** Auth API calls. Returns the unwrapped `data` payload from the envelope. */
export const authApi = {
  register: async (payload) => {
    const { data } = await apiClient.post('/auth/register', payload);
    return data.data;
  },
  login: async (payload) => {
    const { data } = await apiClient.post('/auth/login', payload);
    return data.data;
  },
  me: async () => {
    const { data } = await apiClient.get('/auth/me');
    return data.data.user;
  },
  changePassword: async (payload) => {
    const { data } = await apiClient.post('/auth/change-password', payload);
    return data.data;
  },
};
