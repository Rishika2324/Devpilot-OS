import apiClient from './apiClient.js';

export const noteApi = {
  list: async (params = {}) => {
    const { data } = await apiClient.get('/notes', { params });
    return data.data; // { items, total, page, limit, pages }
  },
  get: async (id) => {
    const { data } = await apiClient.get(`/notes/${id}`);
    return data.data.note;
  },
  create: async (payload) => {
    const { data } = await apiClient.post('/notes', payload);
    return data.data.note;
  },
  update: async (id, payload) => {
    const { data } = await apiClient.patch(`/notes/${id}`, payload);
    return data.data.note;
  },
  remove: async (id) => {
    const { data } = await apiClient.delete(`/notes/${id}`);
    return data.data;
  },
  togglePin: async (id) => {
    const { data } = await apiClient.post(`/notes/${id}/pin`);
    return data.data.note;
  },
};
