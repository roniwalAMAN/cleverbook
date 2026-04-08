import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api',
});

export const getStats = () => api.get('/stats').then(res => res.data);
export const getSettlements = (status) => api.get('/settlements', { params: { status } }).then(res => res.data);
export const getJobs = () => api.get('/jobs').then(res => res.data);
export const getNotifications = () => api.get('/notifications').then(res => res.data);
export const triggerReconciliation = () => api.post('/jobs/trigger').then(res => res.data);
export const uploadSettlements = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/settlements/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then(res => res.data);
};

export default api;
