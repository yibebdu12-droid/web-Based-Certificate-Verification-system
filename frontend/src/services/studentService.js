import axios from 'axios';

const API_URL = '/api/student';

const studentService = {
  getDashboard: async () => {
    const response = await axios.get(`${API_URL}/dashboard`);
    return response.data;
  },

  getAcademicStatus: async () => {
    const response = await axios.get(`${API_URL}/academic-status`);
    return response.data;
  },

  getCertificates: async () => {
    const response = await axios.get(`${API_URL}/certificates`);
    return response.data;
  },

  requestCorrection: async (formData) => {
    const response = await axios.post(`${API_URL}/corrections/request`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  getCorrectionStatus: async () => {
    const response = await axios.get(`${API_URL}/corrections/status`);
    return response.data;
  },

  getProfile: async () => {
    const response = await axios.get(`${API_URL}/profile`);
    return response.data;
  },

  uploadProfilePhoto: async (formData) => {
    const response = await axios.post(`${API_URL}/profile/photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }
};

export default studentService;
