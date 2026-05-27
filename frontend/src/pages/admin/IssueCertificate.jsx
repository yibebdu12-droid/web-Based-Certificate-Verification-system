import { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import SearchableSelect from '../../components/SearchableSelect';
import { CERT_TYPES_BY_TYPE, DEFAULT_CERT_TYPE } from '../../data/institutionPrograms';

const IssueCertificate = () => {
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [formData, setFormData] = useState({
    student_id: '',
    academic_submission_id: '',
    certificate_type: 'DEGREE',
    program: '',
    level: '',
    gpa: '',
    grade: '',
    issue_date: new Date().toISOString().split('T')[0],
    expiry_date: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    loadApprovedSubmissions();
  }, []);

  const loadApprovedSubmissions = async () => {
    try {
      const response = await adminService.getSubmissions('APPROVED');
      setSubmissions(response.data);
    } catch (error) {
      console.error('Failed to load submissions:', error);
    }
  };

  const handleSubmissionSelect = (submissionId) => {
    if (!submissionId) {
      setSelectedSubmission(null);
      setFormData(f => ({ ...f, student_id: '', academic_submission_id: '', program: '', level: '', gpa: '' }));
      return;
    }
    const submission = submissions.find(s => String(s.id) === String(submissionId));
    if (submission) {
      setSelectedSubmission(submission);
      setFormData(f => ({
        ...f,
        student_id: submission.student_fk_id,
        academic_submission_id: submission.id,
        program: submission.program || '',
        level: submission.level || '',
        gpa: submission.gpa || ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await adminService.issueCertificate(formData);
      
      if (response.success) {
        setMessage({ type: 'success', text: `Certificate issued successfully: ${response.data.certificate_id}` });
        setFormData({
          student_id: '', academic_submission_id: '', certificate_type: 'DEGREE',
          program: '', level: '', gpa: '', grade: '',
          issue_date: new Date().toISOString().split('T')[0], expiry_date: ''
        });
        loadApprovedSubmissions();
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to issue certificate' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h2>Issue Certificate</h2>

      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Approved Submission *</label>
            <SearchableSelect
              options={submissions.map(s => ({
                value: String(s.id),
                label: `${s.student_name} (${s.student_code}) — ${s.academic_year} — ${s.program}`
              }))}
              value={String(formData.academic_submission_id)}
              onChange={handleSubmissionSelect}
              placeholder="Type student name, ID or program to search..."
              required
            />
            {submissions.length === 0 && (
              <small style={{ color: '#e65100', marginTop: 4, display: 'block' }}>
                No approved submissions found. Approve submissions first in Review Submissions.
              </small>
            )}
            {formData.academic_submission_id && (
              <small style={{ color: '#2e7d32', marginTop: 4, display: 'block' }}>
                ✅ Program, Level and GPA auto-filled below
              </small>
            )}
          </div>

          {/* Student photo preview */}
          {selectedSubmission && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 16px', background: '#e8f5e9', borderRadius: 10, border: '1.5px solid #a5d6a7', marginBottom: 16 }}>
              {selectedSubmission.student_photo ? (
                <img
                  src={`http://localhost:5000${selectedSubmission.student_photo}`}
                  alt="Student"
                  style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', border: '3px solid #2e7d32', flexShrink: 0 }}
                />
              ) : (
                <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#c8e6c9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, flexShrink: 0 }}>👤</div>
              )}
              <div>
                <div style={{ fontWeight: 800, fontSize: 15, color: '#1b5e20' }}>{selectedSubmission.student_name}</div>
                <div style={{ fontSize: 12, color: '#388e3c' }}>ID: {selectedSubmission.student_code}</div>
                <div style={{ fontSize: 12, color: '#388e3c' }}>{selectedSubmission.institution_name}</div>
                {!selectedSubmission.student_photo && (
                  <div style={{ fontSize: 11, color: '#e65100', marginTop: 2 }}>⚠️ No photo on file</div>
                )}
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label>Certificate Type *</label>
              <select
                value={formData.certificate_type}
                onChange={(e) => setFormData({ ...formData, certificate_type: e.target.value })}
                required
              >
                <option value="DIPLOMA">Diploma</option>
                <option value="DEGREE">Degree</option>
                <option value="CERTIFICATE">Certificate</option>
                <option value="TRANSCRIPT">Transcript</option>
              </select>
            </div>

            <div className="form-group">
              <label>Program *
                <small style={{ color: '#1a237e', fontWeight: 400, marginLeft: 6 }}>
                  (auto-filled from submission)
                </small>
              </label>
              <input
                type="text"
                value={formData.program}
                onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                style={{ background: formData.academic_submission_id ? '#f0f4ff' : '' }}
                required
              />
            </div>

            <div className="form-group">
              <label>Level *
                <small style={{ color: '#1a237e', fontWeight: 400, marginLeft: 6 }}>
                  (auto-filled from submission)
                </small>
              </label>
              <input
                type="text"
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                style={{ background: formData.academic_submission_id ? '#f0f4ff' : '' }}
                required
              />
            </div>

            <div className="form-group">
              <label>GPA
                <small style={{ color: '#1a237e', fontWeight: 400, marginLeft: 6 }}>
                  (auto-filled, 1.00–4.00)
                </small>
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                max="4"
                value={formData.gpa}
                onChange={(e) => setFormData({ ...formData, gpa: e.target.value })}
                style={{ background: formData.academic_submission_id ? '#f0f4ff' : '' }}
              />
            </div>

            <div className="form-group">
              <label>Grade</label>
              <input
                type="text"
                value={formData.grade}
                onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                placeholder="e.g., A, B+, First Class"
              />
            </div>

            <div className="form-group">
              <label>Issue Date *</label>
              <input
                type="date"
                value={formData.issue_date}
                onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Expiry Date (Optional)</label>
              <input
                type="date"
                value={formData.expiry_date}
                onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Issuing...' : 'Issue Certificate'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default IssueCertificate;
