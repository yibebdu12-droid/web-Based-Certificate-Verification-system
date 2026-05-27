import axios from 'axios';

const API_URL = '/api/admin';

const adminService = {
  getSubmissions: async (status) => {
    const params = status ? { status } : {};
    const response = await axios.get(`${API_URL}/submissions`, { params });
    return response.data;
  },

  updateSubmissionStatus: async (data) => {
    const response = await axios.put(`${API_URL}/submissions/status`, data);
    return response.data;
  },

  issueCertificate: async (certificateData) => {
    const response = await axios.post(`${API_URL}/certificates/issue`, certificateData);
    return response.data;
  },

  getInstitutions: async () => {
    const response = await axios.get(`${API_URL}/institutions`);
    return response.data;
  },

  createInstitution: async (data) => {
    const response = await axios.post(`${API_URL}/institutions`, data);
    return response.data;
  },

  updateInstitution: async (id, data) => {
    const response = await axios.put(`${API_URL}/institutions/${id}`, data);
    return response.data;
  },

  deleteInstitution: async (id) => {
    const response = await axios.delete(`${API_URL}/institutions/${id}`);
    return response.data;
  },

  getUsers: async (role) => {
    const response = await axios.get(`${API_URL}/users`, { params: { role } });
    return response.data;
  },

  createUser: async (userData) => {
    const response = await axios.post(`${API_URL}/users`, userData);
    return response.data;
  },

  updateUserStatus: async (id, status) => {
    const response = await axios.put(`${API_URL}/users/${id}/status`, { status });
    return response.data;
  },

  getCorrections: async () => {
    const response = await axios.get(`${API_URL}/corrections`);
    return response.data;
  },

  handleCorrection: async (correctionData) => {
    const response = await axios.put(`${API_URL}/corrections/handle`, correctionData);
    return response.data;
  },

  getVerificationLogs: async (filters) => {
    const response = await axios.get(`${API_URL}/verification-logs`, { params: filters });
    return response.data;
  },

  getReports: async () => {
    const response = await axios.get(`${API_URL}/reports`);
    return response.data;
  }
};

export default adminService;
