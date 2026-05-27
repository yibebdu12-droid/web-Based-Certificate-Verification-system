import { useState, useEffect } from 'react';
import schoolService from '../../services/schoolService';

const SubmissionStatus = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    try {
      const response = await schoolService.getSubmissionStatus();
      setSubmissions(response.data);
    } catch (error) {
      console.error('Failed to load submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'PENDING': 'badge-warning',
      'UNDER_REVIEW': 'badge-info',
      'APPROVED': 'badge-success',
      'REJECTED': 'badge-danger',
      'NEEDS_CORRECTION': 'badge-warning'
    };
    return badges[status] || 'badge-info';
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h2>Submission Status</h2>

      {submissions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
          <p style={{ fontSize: 16 }}>No submissions found.</p>
          <p style={{ fontSize: 13, marginTop: 8 }}>
            Go to <strong>Submit Academic Data</strong> in the sidebar to submit student academic records.
          </p>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Academic Year</th>
              <th>Program</th>
              <th>GPA</th>
              <th>Status</th>
              <th>Submitted</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((submission) => (
              <tr key={submission.id}>
                <td>{submission.student_name}</td>
                <td>{submission.academic_year}</td>
                <td>{submission.program}</td>
                <td>{submission.gpa || 'N/A'}</td>
                <td>
                  <span className={`badge ${getStatusBadge(submission.status)}`}>
                    {submission.status}
                  </span>
                </td>
                <td>{new Date(submission.submitted_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default SubmissionStatus;
