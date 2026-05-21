import { api } from './client.js';

export const getStrategies = () => api.get('/strategies');
export const selectStrategy = (id) => api.post(`/strategies/${id}/select`, {});
