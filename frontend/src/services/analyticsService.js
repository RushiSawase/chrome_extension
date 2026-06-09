import { api } from './api.js';

const toQuery = (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  return params.toString();
};

export const analyticsService = {
  async dashboard(filters) {
    const query = toQuery(filters);
    const { data } = await api.get(`/analytics/dashboard${query ? `?${query}` : ''}`);
    return data.data;
  },

  async weeklyReport(params = {}) {
    const query = toQuery(params);
    const { data } = await api.get(`/analytics/weekly-report${query ? `?${query}` : ''}`);
    return data.data;
  },

  async downloadWeeklyReport(params = {}) {
    const query = toQuery({ ...params, format: 'pdf' });
    const response = await api.get(`/analytics/weekly-report?${query}`, {
      responseType: 'blob'
    });
    return response.data;
  }
};
