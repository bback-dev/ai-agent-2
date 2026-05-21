import { api } from './client.js';

export const getTasks = (agentId) => {
  const query = agentId ? `?agentId=${encodeURIComponent(agentId)}` : '';
  return api.get(`/tasks${query}`);
};
export const getTask = (id) => api.get(`/tasks/${id}`);
export const updateTaskStatus = (id, status) => api.patch(`/tasks/${id}/status`, { status });
