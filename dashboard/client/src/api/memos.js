import { api } from './client.js';

export const getMemos = () => api.get('/memos');
export const addMemo = (content) => api.post('/memos', { content });
