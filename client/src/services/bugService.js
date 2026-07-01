import apiClient from './apiClient.js';

/** Builds multipart FormData from a plain object + File list. */
function toFormData(fields, files = []) {
  const fd = new FormData();
  Object.entries(fields).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    fd.append(k, Array.isArray(v) ? v.join(',') : v);
  });
  files.forEach((f) => fd.append('attachments', f));
  return fd;
}

export const bugApi = {
  list: async (params = {}) => {
    const { data } = await apiClient.get('/bugs', { params });
    return data.data; // { items, total, page, limit, pages }
  },
  stats: async () => {
    const { data } = await apiClient.get('/bugs/stats');
    return data.data.stats;
  },
  get: async (id) => {
    const { data } = await apiClient.get(`/bugs/${id}`);
    return data.data.bug;
  },
  create: async (fields, files) => {
    const { data } = await apiClient.post('/bugs', toFormData(fields, files), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.bug;
  },
  update: async (id, payload) => {
    const { data } = await apiClient.patch(`/bugs/${id}`, payload);
    return data.data.bug;
  },
  remove: async (id) => {
    const { data } = await apiClient.delete(`/bugs/${id}`);
    return data.data;
  },
  addComment: async (id, body) => {
    const { data } = await apiClient.post(`/bugs/${id}/comments`, { body });
    return data.data.bug;
  },
  addAttachments: async (id, files) => {
    const { data } = await apiClient.post(`/bugs/${id}/attachments`, toFormData({}, files), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.bug;
  },
};
