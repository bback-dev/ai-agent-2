import { api } from './client.js';

export const getLogs = (agentId) => {
  const query = agentId ? `?agentId=${encodeURIComponent(agentId)}` : '';
  return api.get(`/logs${query}`);
};
export const getLatestLog = () => api.get('/logs/latest');
