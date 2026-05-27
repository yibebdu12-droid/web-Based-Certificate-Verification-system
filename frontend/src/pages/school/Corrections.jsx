import { useState, useEffect } from 'react';
import schoolService from '../../services/schoolService';

// Generate automatic response text for the student
const generateAutoResponse = (correction, action, analysis) => {
  const studentName = correction.student_name || 'Student';
  const program = correction.program || 'your program';
  const year = correction.academic_year || 'the academic year';
  const desc = correction.description || '';

  if (action === 'approve') {
    const fields = [];
    if (/gpa|grade point|result/.test(desc.toLowerCase())) fields.push('GPA/result');
    if (/program|department/.test(desc.toLowerCase())) fields.push('program');
    if (/level|year/.test(desc.toLowerCase())) fields.push('level/year');
    if (/name|spelling/.test(desc.toLowerCase())) fields.push('name');
    const fieldText = fields.length > 0 ? fields.join(' and ') : 'the requested field';

    return `Dear ${studentName},\n\nWe have reviewed your correction request for ${program} (${year}). After verifying your claim against our records, we confirm that an error was found in ${fieldText}.\n\nYour academic record has been updated accordingly. Please check your updated academic status in the system.\n\nIf you have any further questions, please contact your institution.\n\nBest regards,\nAcademic Records Office`;
  } else {
    let reason = 'we could not verify the error you reported';
    if (!correction.attachment_path) {
      reason = 'no supporting document was provided to verify your claim';
    } else if (desc.length < 20) {
      reason = 'the description did not provide sufficient detail about the error';
    } else if (analysis.passed < analysis.total) {
      reason = 'the information provided does not match our current records';
    }

    return `Dear ${studentName},\n\nWe have reviewed your correction request for ${program} (${year}). Unfortunately, your request has been rejected because ${reason}.\n\nIf you believe this is incorrect, please resubmit your request with:\n- A clear description of the specific error\n- A supporting document (transcript, grade report, or official letter)\n\nBest regards,\nAcademic Records Office`;
  }
};

// Auto-analyze the correction request against database records
const runAutoAnalysis = (correction) => {
  const desc = (correction.description || '').toLowerCase();
  const checks = [];

  // 1. Does the description mention a specific field?
  const mentionsGPA = /gpa|grade point|result/.test(desc);
  const mentionsProgram = /program|department|field|course/.test(desc);
  const mentionsLevel = /level|year|semester/.test(desc);
  const mentionsName = /name|spelling/.test(desc);
  const mentionsYear = /year|academic|semester/.test(desc);

  checks.push({
    label: 'Student described a specific error',
    pass: desc.length > 20,
    detail: desc.length > 20
      ? `Description has ${desc.length} characters — sufficient detail`
      : 'Description is too short — may lack detail',
  });

  checks.push({
    label: 'Error relates to a known field (GPA, program, level, name, year)',
    pass: mentionsGPA || mentionsProgram || mentionsLevel || mentionsName || mentionsYear,
    detail: [
      mentionsGPA && 'GPA/Result',
      mentionsProgram && 'Program',
      mentionsLevel && 'Level/Year',
      mentionsName && 'Name',
      mentionsYear && 'Academic Year',
    ].filter(Boolean).join(', ') || 'No specific field mentioned',
  });

  checks.push({
    label: 'Supporting document attached',
    pass: !!correction.attachment_path,
    detail: correction.attachment_path
      ? '📎 Document attached — can be reviewed'
      : 'No document attached — claim is unverified',
  });

  checks.push({
    label: 'Academic record exists in database',
    pass: !!correction.academic_year && !!correction.program,
    detail: correction.academic_year && correction.program
      ? `${correction.program} — ${correction.academic_year}`
      : 'Academic record data missing',
  });

  checks.push({
    label: 'GPA value is within valid range (if mentioned)',
    pass: !mentionsGPA || !correction.gpa || (parseFloat(correction.gpa) >= 1 && parseFloat(correction.gpa) <= 4),
    detail: correction.gpa
      ? `Current GPA on record: ${correction.gpa}`
      : 'No GPA on record for this submission',
  });

  // Auto-decision logic
  const passed = checks.filter(c => c.pass).length;
  const total = checks.length;
  const hasDoc = !!correction.attachment_path;
  const hasDetail = desc.length > 20;
  const hasSpecificField = mentionsGPA || mentionsProgram || mentionsLevel || mentionsName || mentionsYear;

  let recommendation, recommendationColor, recommendationTab;

  if (passed === total && hasDoc) {
    recommendation = '✅ System recommends APPROVE — all checks passed and document attached';
    recommendationColor = '#2e7d32';
    recommendationTab = 'approve';
  } else if (!hasDetail || !hasSpecificField) {
    recommendation = '❌ System recommends REJECT — description lacks specific details or field reference';
    recommendationColor = '#c62828';
    recommendationTab = 'reject';
  } else if (!hasDoc) {
    recommendation = '⚠️ System suggests REVIEW — no supporting document. Ask student to provide proof.';
    recommendationColor = '#e65100';
    recommendationTab = 'reject';
  } else {
    recommendation = '⚠️ System suggests REVIEW — some checks failed. Manual verification needed.';
    recommendationColor = '#e65100';
    recommendationTab = 'reject';
  }

  return { checks, recommendation, recommendationColor, recommendationTab, passed, total };
};

const REJECT_REASONS = [
  "Student's claim does not match institution records",
  'No valid proof or supporting document provided',
  'The original submitted data was correct',
  'Description lacks specific details about the error',
  'Correction request is not valid or out of scope',
];

const SchoolCorrections = () => {
  const [corrections, setCorrections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [responseNotes, setResponseNotes] = useState('');
  const [selectedReason, setSelectedReason] = useState('');
  const [activeTab, setActiveTab] = useState('auto');
  const [processing, setProcessing] = useState(false);
  const [updatedData, setUpdatedData] = useState({ student_name: '', gpa: '', program: '', level: '' });

  useEffect(() => { loadCorrections(); }, []);

  const loadCorrections = async () => {
    try {
      const response = await schoolService.getCorrections();
      setCorrections(response.data);
    } catch (error) {
      console.error('Failed to load corrections:', error);
    } finally {
      setLoading(false);
    }
  };

  const openReview = (correction) => {
    const result = runAutoAnalysis(correction);
    setSelected(correction);
    setAnalysis(result);
    setResponseNotes('');
    setSelectedReason('');
    setActiveTab(result.recommendationTab === 'approve' ? 'auto' : 'auto');
    setUpdatedData({
      student_name: correction.student_name || '',
      gpa: correction.gpa || '',
      program: correction.program || '',
      level: correction.level || ''
    });
  };

  const handleCorrection = async (action) => {
    if (!selected) return;
    if (action === 'reject' && !selectedReason && !responseNotes.trim()) {
      alert('Please select a rejection reason or enter notes.');
      return;
    }
    setProcessing(true);
    try {
      const notes = selectedReason
        ? `${selectedReason}${responseNotes ? '. ' + responseNotes : ''}`
        : responseNotes;
      await schoolService.handleCorrection({
        correction_id: selected.id,
        action,
        response_notes: notes,
        updated_data: action === 'approve' ? updatedData : undefined
      });
      setSelected(null);
      loadCorrections();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to handle correction');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (s) => ({
    PENDING: 'badge-warning', UNDER_REVIEW: 'badge-info',
    APPROVED: 'badge-success', REJECTED: 'badge-danger'
  })[s] || 'badge-info';

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h2>Academic Corrections</h2>
      <p style={{ color: '#666', fontSize: 13, marginBottom: 16 }}>
        Students have reported errors in their academic submissions. The system auto-analyzes each request.
      </p>

      {corrections.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: '#888' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
          <p>No academic correction requests.</p>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Student</th><th>Academic Year</th><th>Program</th>
              <th>Error Description</th><th>Status</th><th>Submitted</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {corrections.map(c => (
              <tr key={c.id}>
                <td>{c.student_name}</td>
                <td>{c.academic_year}</td>
                <td>{c.program}</td>
                <td style={{ maxWidth: 200 }}>{c.description?.substring(0, 60)}...</td>
                <td><span className={`badge ${getStatusBadge(c.status)}`}>{c.status}</span></td>
                <td>{new Date(c.submitted_at).toLocaleDateString()}</td>
                <td>
                  {c.status === 'PENDING' ? (
                    <button onClick={() => openReview(c)} className="btn btn-primary"
                      style={{ padding: '5px 10px', fontSize: 12 }}>Review</button>
                  ) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selected && analysis && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ maxWidth: 660, width: '92%', maxHeight: '92vh', overflowY: 'auto' }}>
            <h3 style={{ color: '#1a237e', marginBottom: 16 }}>📋 Review Academic Correction</h3>

            {/* Current record */}
            <div style={{ background: '#f0f4ff', borderRadius: 8, padding: '14px 16px', marginBottom: 12 }}>
              <p style={{ fontWeight: 700, color: '#1a237e', marginBottom: 8 }}>Current Academic Record</p>
              {[['Student', selected.student_name], ['Academic Year', selected.academic_year], ['Program', selected.program], ['Level', selected.level], ['GPA', selected.gpa || '—']].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', gap: 8, marginBottom: 5, fontSize: 14 }}>
                  <span style={{ color: '#555', width: 120, flexShrink: 0 }}>{label}:</span>
                  <span style={{ fontWeight: 600 }}>{val}</span>
                </div>
              ))}
            </div>

            {/* Student's error */}
            <div style={{ background: '#fff3e0', borderRadius: 8, padding: '12px 16px', marginBottom: 14, border: '1px solid #ffe0b2' }}>
              <p style={{ fontWeight: 700, color: '#e65100', marginBottom: 6 }}>⚠️ Student's Reported Error</p>
              <p style={{ fontSize: 14 }}>{selected.description}</p>
              {selected.attachment_path && (
                <a href={`http://localhost:5000${selected.attachment_path}`} target="_blank" rel="noreferrer"
                  style={{ fontSize: 13, color: '#1565c0', marginTop: 6, display: 'block' }}>
                  📎 View Attached Document
                </a>
              )}
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 14 }}>
              {[
                { key: 'auto',    label: `🤖 Auto Analysis (${analysis.passed}/${analysis.total})` },
                { key: 'approve', label: '✅ Approve' },
                { key: 'reject',  label: '❌ Reject' },
              ].map(tab => (
                <button key={tab.key} onClick={() => {
                  setActiveTab(tab.key);
                  // Auto-fill response when switching to approve/reject
                  if (tab.key === 'approve' || tab.key === 'reject') {
                    setResponseNotes(generateAutoResponse(selected, tab.key, analysis));
                  }
                }} style={{
                  flex: 1, padding: '8px 4px', border: 'none', borderRadius: 6,
                  cursor: 'pointer', fontSize: 12, fontWeight: 600,
                  background: activeTab === tab.key
                    ? (tab.key === 'approve' ? '#2e7d32' : tab.key === 'reject' ? '#c62828' : '#1565c0')
                    : '#eee',
                  color: activeTab === tab.key ? '#fff' : '#555'
                }}>{tab.label}</button>
              ))}
            </div>

            {/* Auto-navigation banner */}
            {activeTab !== 'auto' && (
              <div style={{
                background: analysis.recommendationTab === 'approve' ? '#e8f5e9' : '#fff3e0',
                border: `1px solid ${analysis.recommendationTab === 'approve' ? '#c8e6c9' : '#ffe082'}`,
                borderRadius: 8, padding: '10px 14px', marginBottom: 14, fontSize: 13
              }}>
                {analysis.recommendation}
                <button onClick={() => setActiveTab('auto')}
                  style={{ marginLeft: 10, background: 'none', border: 'none', cursor: 'pointer', color: '#1565c0', fontSize: 12, fontWeight: 600, textDecoration: 'underline' }}>
                  View analysis
                </button>
              </div>
            )}

            {/* AUTO ANALYSIS TAB */}
            {activeTab === 'auto' && (
              <div>
                <div style={{
                  background: analysis.recommendationTab === 'approve' ? '#e8f5e9' : '#fff3e0',
                  border: `1px solid ${analysis.recommendationTab === 'approve' ? '#c8e6c9' : '#ffe082'}`,
                  borderRadius: 8, padding: '12px 16px', marginBottom: 14
                }}>
                  <p style={{ fontWeight: 700, color: analysis.recommendationColor, fontSize: 14 }}>
                    {analysis.recommendation}
                  </p>
                </div>
                {analysis.checks.map((check, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10,
                    padding: '10px 14px', marginBottom: 6, borderRadius: 8,
                    background: check.pass ? '#f0fdf4' : '#fef2f2',
                    border: `1px solid ${check.pass ? '#bbf7d0' : '#fecaca'}`
                  }}>
                    <span style={{ fontSize: 18, flexShrink: 0 }}>{check.pass ? '✅' : '❌'}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13, color: check.pass ? '#166534' : '#991b1b' }}>{check.label}</div>
                      <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{check.detail}</div>
                    </div>
                  </div>
                ))}
                <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 10 }}>
                  Switch to Approve or Reject tab to take action.
                </p>
              </div>
            )}

            {/* APPROVE TAB */}
            {activeTab === 'approve' && (
              <div>
                <p style={{ fontWeight: 600, color: '#1a237e', marginBottom: 8 }}>
                  Enter Corrected Values (leave blank to keep existing):
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {[['student_name', 'Student Name'], ['gpa', 'GPA'], ['program', 'Program'], ['level', 'Level']].map(([field, label]) => (
                    <div className="form-group" key={field}>
                      <label>{label}</label>
                      <input type="text" value={updatedData[field]}
                        onChange={(e) => setUpdatedData(u => ({ ...u, [field]: e.target.value }))}
                        placeholder={`Corrected ${label.toLowerCase()}`} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* REJECT TAB */}
            {activeTab === 'reject' && (
              <div>
                <p style={{ fontSize: 13, color: '#555', marginBottom: 10 }}>Select the reason for rejection:</p>
                {REJECT_REASONS.map(r => (
                  <label key={r} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8, cursor: 'pointer', fontSize: 14 }}>
                    <input type="radio" name="school_reject_reason" value={r}
                      checked={selectedReason === r} onChange={() => setSelectedReason(r)} style={{ marginTop: 2 }} />
                    {r}
                  </label>
                ))}
              </div>
            )}

            <div className="form-group" style={{ marginTop: 14 }}>
              <label>Response to Student
                <small style={{ color: '#1565c0', fontWeight: 400, marginLeft: 6 }}>
                  (auto-generated — you can edit before sending)
                </small>
              </label>
              <textarea value={responseNotes} onChange={(e) => setResponseNotes(e.target.value)}
                rows="6" placeholder="Switch to Approve or Reject tab to generate automatic response..." />
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              {activeTab === 'approve' && (
                <button onClick={() => handleCorrection('approve')} className="btn btn-success" disabled={processing}>
                  {processing ? 'Processing...' : '✅ Approve & Update Record'}
                </button>
              )}
              {activeTab === 'reject' && (
                <button onClick={() => handleCorrection('reject')} className="btn btn-danger" disabled={processing}>
                  {processing ? 'Processing...' : '❌ Reject Request'}
                </button>
              )}
              <button onClick={() => setSelected(null)} className="btn" style={{ background: '#6c757d', color: '#fff' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchoolCorrections;
