import apiClient from './apiClient.js';

export const activityApi = {
  recent: async () => {
    const { data } = await apiClient.get('/activity');
    return data.data.items;
  },
  weekly: async () => {
    const { data } = await apiClient.get('/activity/weekly');
    return data.data.days; // [{ day: 'YYYY-MM-DD', count }]
  },
};
