import apiClient from './apiClient.js';

/** Project + Kanban task API calls. Each returns the unwrapped payload. */
export const projectApi = {
  list: async (params = {}) => {
    const { data } = await apiClient.get('/projects', { params });
    return data.data.projects;
  },
  create: async (payload) => {
    const { data } = await apiClient.post('/projects', payload);
    return data.data.project;
  },
  get: async (id) => {
    const { data } = await apiClient.get(`/projects/${id}`);
    return data.data.project;
  },
  update: async (id, payload) => {
    const { data } = await apiClient.patch(`/projects/${id}`, payload);
    return data.data.project;
  },
  remove: async (id) => {
    const { data } = await apiClient.delete(`/projects/${id}`);
    return data.data;
  },
};

export const taskApi = {
  board: async (projectId) => {
    const { data } = await apiClient.get(`/projects/${projectId}/tasks`);
    return data.data.board;
  },
  create: async (projectId, payload) => {
    const { data } = await apiClient.post(`/projects/${projectId}/tasks`, payload);
    return data.data.task;
  },
  update: async (projectId, taskId, payload) => {
    const { data } = await apiClient.patch(`/projects/${projectId}/tasks/${taskId}`, payload);
    return data.data.task;
  },
  remove: async (projectId, taskId) => {
    const { data } = await apiClient.delete(`/projects/${projectId}/tasks/${taskId}`);
    return data.data;
  },
  move: async (projectId, taskId, payload) => {
    const { data } = await apiClient.patch(
      `/projects/${projectId}/tasks/${taskId}/move`,
      payload
    );
    return data.data.board;
  },
};
