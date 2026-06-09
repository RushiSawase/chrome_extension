import { api } from './api.js';

export const trackingService = {
  async list(filters) {
    const params = new URLSearchParams(filters);
    const { data } = await api.get(`/tracking?${params.toString()}`);
    return data.data;
  },

  async stats(filters) {
    const params = new URLSearchParams(filters);
    const { data } = await api.get(`/tracking/stats?${params.toString()}`);
    return data.data;
  }
};
