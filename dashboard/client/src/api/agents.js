import { api } from './client.js';

export const getAgents = () => api.get('/agents');
export const getAgent = (id) => api.get(`/agents/${id}`);
export const updateAgentStatus = (id, status) => api.patch(`/agents/${id}/status`, { status });
