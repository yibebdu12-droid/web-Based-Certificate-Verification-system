import axios from 'axios';

const API_URL = '/api/school';

const schoolService = {
  registerStudent: async (studentData) => {
    // Build FormData so photo file can be included
    const formData = new FormData();
    Object.entries(studentData).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        formData.append(key, value);
      }
    });
    const response = await axios.post(`${API_URL}/students/register`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  submitAcademicData: async (formData) => {
    const response = await axios.post(`${API_URL}/academic/submit`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  getSubmissionStatus: async () => {
    const response = await axios.get(`${API_URL}/academic/status`);
    return response.data;
  },

  getStudentsList: async () => {
    const response = await axios.get(`${API_URL}/students`);
    return response.data;
  },

  deleteStudent: async (id) => {
    const response = await axios.delete(`${API_URL}/students/${id}`);
    return response.data;
  },

  getInstitutionInfo: async () => {
    const response = await axios.get(`${API_URL}/institution-info`);
    return response.data;
  },

  getCorrections: async () => {
    const response = await axios.get(`${API_URL}/corrections`);
    return response.data;
  },

  handleCorrection: async (correctionData) => {
    const response = await axios.put(`${API_URL}/corrections/handle`, correctionData);
    return response.data;
  }
};

export default schoolService;
