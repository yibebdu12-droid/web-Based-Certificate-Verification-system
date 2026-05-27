import { useState, useEffect } from 'react';
import studentService from '../../services/studentService';

const RequestCorrection = () => {
  const [formData, setFormData] = useState({
    correction_type: 'ACADEMIC',
    reference_id: '',
    description: ''
  });
  const [submissions, setSubmissions] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [academicRes, certRes] = await Promise.all([
        studentService.getAcademicStatus(),
        studentService.getCertificates()
      ]);
      setSubmissions(academicRes.data || []);
      setCertificates(certRes.data || []);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const data = new FormData();
      data.append('correction_type', formData.correction_type);
      data.append('reference_id', formData.reference_id);
      data.append('description', formData.description);

      const response = await studentService.requestCorrection(data);
      if (response.success) {
        setMessage({ type: 'success', text: 'Correction request submitted successfully' });
        setFormData({ correction_type: 'ACADEMIC', reference_id: '', description: '' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to submit correction request' });
    } finally {
      setLoading(false);
    }
  };

  const isAcademic = formData.correction_type === 'ACADEMIC';
  const referenceOptions = isAcademic
    ? submissions.filter(s => s.status === 'APPROVED')
    : certificates.filter(c => c.status === 'ACTIVE');

  // Find the currently selected record to preview
  const selectedRecord = referenceOptions.find(
    item => String(item.id) === String(formData.reference_id)
  );

  return (
    <div className="container" style={{ maxWidth: '680px' }}>
      <h2>Request Correction</h2>

      {message.text && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Correction Type</label>
            <select
              value={formData.correction_type}
              onChange={(e) => setFormData({ ...formData, correction_type: e.target.value, reference_id: '' })}
              required
            >
              <option value="ACADEMIC">Academic Record</option>
              <option value="CERTIFICATE">Certificate</option>
            </select>
          </div>

          <div className="form-group">
            <label>Select {isAcademic ? 'Academic Submission' : 'Certificate'}</label>
            <select
              value={formData.reference_id}
              onChange={(e) => setFormData({ ...formData, reference_id: e.target.value })}
              required
            >
              <option value="">-- Select --</option>
              {referenceOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {isAcademic
                    ? `${item.academic_year} — ${item.program} (${item.status})`
                    : `${item.certificate_id} — ${item.certificate_type} — ${item.program}`
                  }
                </option>
              ))}
            </select>
            {referenceOptions.length === 0 && (
              <small style={{ color: '#e53935' }}>
                {isAcademic
                  ? 'No approved academic submissions found.'
                  : 'No active certificates found.'}
              </small>
            )}
          </div>

          {/* Preview selected record */}
          {selectedRecord && (
            <div style={{
              background: '#f0f4ff', border: '1px solid #c5cae9',
              borderRadius: '8px', padding: '16px', marginBottom: '16px'
            }}>
              <p style={{ fontWeight: 600, marginBottom: '10px', color: '#1a237e' }}>
                📋 Selected {isAcademic ? 'Academic Record' : 'Certificate'} Details
              </p>
              {isAcademic ? (
                <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse' }}>
                  <tbody>
                    {[
                      ['Program',       selectedRecord.program],
                      ['Academic Year', selectedRecord.academic_year],
                      ['Semester',      selectedRecord.semester || '—'],
                      ['Level',         selectedRecord.level],
                      ['GPA',           selectedRecord.gpa ?? '—'],
                      ['Status',        selectedRecord.status],
                      ['Submitted',     new Date(selectedRecord.submitted_at).toLocaleDateString()],
                    ].map(([label, val]) => (
                      <tr key={label}>
                        <td style={{ padding: '4px 8px', color: '#555', width: '140px' }}>{label}</td>
                        <td style={{ padding: '4px 8px', fontWeight: 500 }}>{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse' }}>
                  <tbody>
                    {[
                      ['Certificate ID',   selectedRecord.certificate_id],
                      ['Type',             selectedRecord.certificate_type],
                      ['Program',          selectedRecord.program],
                      ['Level',            selectedRecord.level],
                      ['GPA',              selectedRecord.gpa ?? '—'],
                      ['Grade',            selectedRecord.grade || '—'],
                      ['Issue Date',       new Date(selectedRecord.issue_date).toLocaleDateString()],
                      ['Status',           selectedRecord.status],
                    ].map(([label, val]) => (
                      <tr key={label}>
                        <td style={{ padding: '4px 8px', color: '#555', width: '140px' }}>{label}</td>
                        <td style={{ padding: '4px 8px', fontWeight: 500 }}>{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <p style={{ marginTop: '10px', fontSize: '13px', color: '#e53935' }}>
                ⚠️ Review the data above carefully. In your description below, explain exactly what is wrong and what the correct value should be.
              </p>
            </div>
          )}

          <div className="form-group">
            <label>Description of Error *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="5"
              placeholder="Describe what is wrong and what the correct value should be. Example: My program is shown as Social Science Stream but it should be Natural Science Stream."
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading || !formData.reference_id}>
            {loading ? 'Submitting...' : 'Submit Correction Request'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RequestCorrection;
