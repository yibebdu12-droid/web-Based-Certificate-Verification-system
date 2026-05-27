import { useState, useEffect } from 'react';
import studentService from '../../services/studentService';

const MyAcademicStatus = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAcademicStatus();
  }, []);

  const loadAcademicStatus = async () => {
    try {
      const response = await studentService.getAcademicStatus();
      setSubmissions(response.data);
    } catch (error) {
      console.error('Failed to load academic status:', error);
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
      <h2>My Academic Status</h2>

      {submissions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
          <p style={{ fontSize: 16 }}>No academic submissions found.</p>
          <p style={{ fontSize: 13, marginTop: 8 }}>Your institution has not submitted any academic data for you yet.</p>
        </div>
      ) : (
        <div style={{ marginTop: '20px' }}>
          {submissions.map((submission) => (
            <div key={submission.id} className="card" style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h3>{submission.academic_year} - {submission.semester}</h3>
                <span className={`badge ${getStatusBadge(submission.status)}`}>
                  {submission.status}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div><strong>Program:</strong> {submission.program}</div>
                <div><strong>Level:</strong> {submission.level}</div>
                <div><strong>GPA:</strong> {submission.gpa || 'N/A'}</div>
                <div><strong>Credits:</strong> {submission.total_credits || 'N/A'}</div>
                <div><strong>Submitted:</strong> {new Date(submission.submitted_at).toLocaleDateString()}</div>
                {submission.reviewed_at && (
                  <div><strong>Reviewed:</strong> {new Date(submission.reviewed_at).toLocaleDateString()}</div>
                )}
              </div>

              {submission.review_notes && (
                <div style={{ marginTop: '15px', padding: '10px', background: '#f5f5f5', borderRadius: '5px' }}>
                  <strong>Review Notes:</strong>
                  <p style={{ marginTop: '5px' }}>{submission.review_notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAcademicStatus;
