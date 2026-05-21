import { api } from './client.js';

export const getDashboardSummary = () => api.get('/dashboard/summary');
