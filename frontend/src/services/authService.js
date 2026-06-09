import { api } from './api.js';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },

  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },

  async profile() {
    const { data } = await api.get('/user/profile');
    return data.user;
  }
};
