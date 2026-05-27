import axios from 'axios';

const correctionService = {
  // This service is used by both student and school/admin
  // Actual endpoints are in studentService, schoolService, and adminService
  
  getCorrectionTypeBadge: (type) => {
    return type === 'ACADEMIC' ? 'badge-info' : 'badge-warning';
  },

  getStatusBadge: (status) => {
    const badges = {
      'PENDING': 'badge-warning',
      'UNDER_REVIEW': 'badge-info',
      'APPROVED': 'badge-success',
      'REJECTED': 'badge-danger'
    };
    return badges[status] || 'badge-info';
  }
};

export default correctionService;
