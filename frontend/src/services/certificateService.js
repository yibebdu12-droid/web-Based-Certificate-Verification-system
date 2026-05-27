import axios from 'axios';

const API_URL = '/api/certificate';

const certificateService = {
  verifyCertificate: async (certificate_id, method = 'CERTIFICATE_ID') => {
    const response = await axios.post(`${API_URL}/verify`, { certificate_id, method });
    return response.data;
  },

  getVerificationHistory: async () => {
    const response = await axios.get(`${API_URL}/verification-history`);
    return response.data;
  }
};

export default certificateService;
