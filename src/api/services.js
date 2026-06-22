import api from './axios';

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getActivity: () => api.get('/dashboard/activity'),
  getCharts: () => api.get('/dashboard/charts'),
};

const parseBlobErrorMessage = async (blob) => {
  try {
    const text = await blob.text();
    const json = JSON.parse(text);
    return json.message || json.error || 'Download failed';
  } catch {
    return 'Download failed';
  }
};

export const documentsAPI = {
  getAll: (params) => api.get('/documents', { params }),
  getById: (id) => api.get(`/documents/${id}`),
  upload: (formData) => api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => api.delete(`/documents/${id}`),
  download: async (id) => {
    console.log('[Documents] Calling download API for document:', id);
    try {
      const response = await api.get(`/documents/${id}/download`, {
        responseType: 'blob',
      });

      const contentType = response.headers['content-type'] || '';
      if (contentType.includes('application/json')) {
        const message = await parseBlobErrorMessage(response.data);
        throw new Error(message);
      }

      return response;
    } catch (error) {
      if (error.response?.data instanceof Blob) {
        const message = await parseBlobErrorMessage(error.response.data);
        error.parsedMessage = message;
      }
      throw error;
    }
  },
};

export const copilotAPI = {
  query: (question, chatId, documentId) => api.post('/copilot/query', { question, chatId, documentId }),
  getHistory: () => api.get('/copilot/history'),
  getChat: (id) => api.get(`/copilot/chats/${id}`),
  createChat: () => api.post('/copilot/chats'),
};

export const rcaAPI = {
  getIncidents: () => api.get('/rca/incidents'),
  analyze: (incidentId, dataSources) => api.post('/rca/analyze', { incidentId, dataSources }),
  getLessons: (incidentId) => api.get(`/rca/lessons/${incidentId}`),
};

export const complianceAPI = {
  getReports: () => api.get('/compliance/reports'),
  analyze: () => api.post('/compliance/analyze'),
};

export const graphAPI = {
  getGraph: () => api.get('/graph'),
};

export const assetsAPI = {
  getAll: (params) => api.get('/assets', { params }),
  getStats: () => api.get('/assets/stats'),
};

export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
};
