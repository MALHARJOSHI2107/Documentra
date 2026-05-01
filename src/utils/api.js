import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const uploadDocument = (formData, onProgress) =>
  api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => onProgress && onProgress(Math.round((e.loaded / e.total) * 100))
  });

export const getDocuments = (params) => api.get('/documents', { params });
export const getDocument = (id) => api.get(`/documents/${id}`);
export const getRecentDocuments = () => api.get('/documents/recent');
export const updateDocument = (id, data) => api.patch(`/documents/${id}`, data);
export const deleteDocument = (id) => api.delete(`/documents/${id}`);

export const getAnalyticsSummary = () => api.get('/analytics/summary');
export const getConfidenceDistribution = () => api.get('/analytics/confidence-distribution');

export const getAdminConfig = () => api.get('/admin/config');
export const updateAdminConfig = (data) => api.put('/admin/config', data);
export const updateWidget = (id, data) => api.patch(`/admin/widgets/${id}`, data);
export const generateDemoDataset = () => api.post('/admin/demo-dataset');

export const getAuditLogs = (params) => api.get('/audit', { params });

export default api;