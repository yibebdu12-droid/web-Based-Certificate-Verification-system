import { useState, useEffect } from 'react';
import adminService from '../../services/adminService';

// Generate automatic response text for the student
const generateAutoResponse = (correction, action, analysis) => {
  const studentName = correction.student_name || 'Student';
  const certId = correction.certificate_id || 'your certificate';
  const program = correction.program || 'your program';
  const desc = correction.description || '';

  if (action === 'approve') {
    const fields = [];
    if (/name|spelling/.test(desc.toLowerCase())) fields.push('name');
    if (/program|department/.test(desc.toLowerCase())) fields.push('program');
    if (/gpa|grade point/.test(desc.toLowerCase())) fields.push('GPA');
    if (/grade|class|distinction/.test(desc.toLowerCase())) fields.push('grade');
    if (/type|diploma|degree/.test(desc.toLowerCase())) fields.push('certificate type');
    if (/level/.test(desc.toLowerCase())) fields.push('level');
    const fieldText = fields.length > 0 ? fields.join(' and ') : 'the reported field';

    return `Dear ${studentName},\n\nWe have reviewed your correction request for certificate ${certId} (${program}).\n\nAfter verifying your claim against the original academic submission and supporting documents, we confirm that an error was found in ${fieldText}.\n\nYour certificate has been updated accordingly. Please log in to view your updated certificate.\n\nIf you have any further questions, please contact the Ministry office.\n\nBest regards,\nMinistry Certificate Office`;
  } else {
    let reason = 'we could not verify the error you reported';
    if (!correction.attachment_path) {
      reason = 'no supporting document was provided to verify your claim';
    } else if (desc.length < 20) {
      reason = 'the description did not provide sufficient detail about the specific error';
    } else if (analysis.passed < analysis.total) {
      reason = 'the information provided does not match the original approved academic submission';
    }

    return `Dear ${studentName},\n\nWe have reviewed your correction request for certificate ${certId} (${program}). Unfortunately, your request has been rejected because ${reason}.\n\nIf you believe this is incorrect, please resubmit your request with:\n- A clear and specific description of the error\n- A supporting document (official transcript, grade report, or letter from your institution)\n\nNote: Certificate corrections can only be made if the error is confirmed against the original approved academic submission.\n\nBest regards,\nMinistry Certificate Office`;
  }
};

// Auto-analyze certificate correction request
const runAutoAnalysis = (correction) => {
  const desc = (correction.description || '').toLowerCase();
  const checks = [];

  const mentionsName    = /name|spelling|full name/.test(desc);
  const mentionsProgram = /program|department|field|course/.test(desc);
  const mentionsGPA     = /gpa|grade point|result/.test(desc);
  const mentionsGrade   = /grade|class|distinction|pass/.test(desc);
  const mentionsType    = /type|diploma|degree|certificate/.test(desc);
  const mentionsLevel   = /level|year/.test(desc);
  const hasDetail       = desc.length > 20;
  const hasDoc          = !!correction.attachment_path;

  checks.push({
    label: 'Student described a specific error',
    pass: hasDetail,
    detail: hasDetail
      ? `Description: "${correction.description?.substring(0, 80)}..."`
      : 'Description too short — insufficient detail',
  });

  checks.push({
    label: 'Error relates to a certificate field',
    pass: mentionsName || mentionsProgram || mentionsGPA || mentionsGrade || mentionsType || mentionsLevel,
    detail: [
      mentionsName    && 'Name',
      mentionsProgram && 'Program',
      mentionsGPA     && 'GPA',
      mentionsGrade   && 'Grade',
      mentionsType    && 'Certificate Type',
      mentionsLevel   && 'Level',
    ].filter(Boolean).join(', ') || 'No specific certificate field mentioned',
  });

  checks.push({
    label: 'Supporting document attached',
    pass: hasDoc,
    detail: hasDoc
      ? '📎 Document attached — can verify claim'
      : 'No document — claim cannot be independently verified',
  });

  checks.push({
    label: 'Certificate is currently ACTIVE',
    pass: correction.status !== 'REVOKED' && correction.status !== 'EXPIRED',
    detail: `Certificate status: ${correction.status || 'ACTIVE'}`,
  });

  checks.push({
    label: 'GPA on certificate is within valid range (if applicable)',
    pass: !correction.gpa || (parseFloat(correction.gpa) >= 1 && parseFloat(correction.gpa) <= 4),
    detail: correction.gpa
      ? `Current GPA on certificate: ${correction.gpa}`
      : 'No GPA on this certificate',
  });

  checks.push({
    label: 'Certificate ID is present',
    pass: !!correction.certificate_id,
    detail: correction.certificate_id || 'Certificate ID missing',
  });

  const passed = checks.filter(c => c.pass).length;
  const total  = checks.length;

  let recommendation, recommendationColor, recommendationTab;

  if (passed === total && hasDoc) {
    recommendation = '✅ System recommends APPROVE — all checks passed and document attached';
    recommendationColor = '#2e7d32';
    recommendationTab = 'approve';
  } else if (!hasDetail || (!mentionsName && !mentionsProgram && !mentionsGPA && !mentionsGrade && !mentionsType && !mentionsLevel)) {
    recommendation = '❌ System recommends REJECT — no specific field mentioned or description too vague';
    recommendationColor = '#c62828';
    recommendationTab = 'reject';
  } else if (!hasDoc) {
    recommendation = '❌ System recommends REJECT — no supporting document provided';
    recommendationColor = '#c62828';
    recommendationTab = 'reject';
  } else {
    recommendation = '⚠️ System suggests REVIEW — some checks failed. Manual verification needed.';
    recommendationColor = '#e65100';
    recommendationTab = 'reject';
  }

  return { checks, recommendation, recommendationColor, recommendationTab, passed, total };
};

const REJECT_REASONS = [
  'Certificate matches the approved submission exactly — no error exists',
  'Student is attempting to change legitimate results',
  'No valid proof or supporting document provided',
  'Description lacks specific details about the error',
  'Correction request is duplicate or already handled',
];

const Corrections = () => {
  const [corrections, setCorrections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [responseNotes, setResponseNotes] = useState('');
  const [selectedReason, setSelectedReason] = useState('');
  const [activeTab, setActiveTab] = useState('auto');
  const [processing, setProcessing] = useState(false);
  const [updatedData, setUpdatedData] = useState({ student_name: '', program: '', level: '', gpa: '', grade: '' });

  useEffect(() => { loadCorrections(); }, []);

  const loadCorrections = async () => {
    try {
      const response = await adminService.getCorrections();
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
    setActiveTab('auto');
    setUpdatedData({
      student_name: correction.student_name || '',
      program: correction.program || '',
      level: correction.level || '',
      gpa: correction.gpa || '',
      grade: correction.grade || ''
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
      const notes = selectedReason ? `${selectedReason}${responseNotes ? '. ' + responseNotes : ''}` : responseNotes;
      await adminService.handleCorrection({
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

  const getStatusBadge = (s) => ({ PENDING: 'badge-warning', UNDER_REVIEW: 'badge-info', APPROVED: 'badge-success', REJECTED: 'badge-danger' })[s] || 'badge-info';

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h2>Certificate Corrections</h2>
      <p style={{ color: '#666', fontSize: 13, marginBottom: 16 }}>
        The system auto-analyzes each correction request before you decide.
      </p>

      {corrections.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: '#888' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
          <p>No certificate correction requests.</p>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Student</th><th>Certificate ID</th><th>Program</th>
              <th>Error Description</th><th>Status</th><th>Submitted</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {corrections.map(c => (
              <tr key={c.id}>
                <td>{c.student_name}</td>
                <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{c.certificate_id}</td>
                <td>{c.program}</td>
                <td style={{ maxWidth: 200 }}>{c.description?.substring(0, 60)}...</td>
                <td><span className={`badge ${getStatusBadge(c.status)}`}>{c.status}</span></td>
                <td>{new Date(c.submitted_at).toLocaleDateString()}</td>
                <td>
                  {c.status === 'PENDING'
                    ? <button onClick={() => openReview(c)} className="btn btn-primary" style={{ padding: '5px 10px', fontSize: 12 }}>Review</button>
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selected && analysis && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ maxWidth: 660, width: '92%', maxHeight: '92vh', overflowY: 'auto' }}>
            <h3 style={{ color: '#1a237e', marginBottom: 16 }}>🔍 Review Certificate Correction</h3>

            {/* Current certificate data */}
            <div style={{ background: '#f0f4ff', borderRadius: 8, padding: '14px 16px', marginBottom: 12 }}>
              <p style={{ fontWeight: 700, color: '#1a237e', marginBottom: 8 }}>Current Certificate Data</p>
              {[['Student', selected.student_name], ['Certificate ID', selected.certificate_id], ['Type', selected.certificate_type], ['Program', selected.program], ['Level', selected.level], ['GPA', selected.gpa || '—'], ['Grade', selected.grade || '—']].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', gap: 8, marginBottom: 5, fontSize: 14 }}>
                  <span style={{ color: '#555', width: 130, flexShrink: 0 }}>{label}:</span>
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
                { key: 'approve', label: '✅ Approve & Update' },
                { key: 'reject',  label: '❌ Reject' },
              ].map(tab => (
                <button key={tab.key} onClick={() => {
                  setActiveTab(tab.key);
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

            {/* Banner on non-auto tabs */}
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

            {/* AUTO ANALYSIS */}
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

            {/* APPROVE */}
            {activeTab === 'approve' && (
              <div>
                {/* Field-specific guidance based on what student reported */}
                {(() => {
                  const desc = (selected.description || '').toLowerCase();
                  const hints = [];
                  if (/program|stream|department|natural|social|science/.test(desc))
                    hints.push({ field: 'program', hint: 'Student reported a program/stream error. Check the correct stream (Natural Science or Social Science) and enter it in Program below.' });
                  if (/gpa|grade point/.test(desc))
                    hints.push({ field: 'gpa', hint: 'Student reported a GPA error. Verify against the original academic submission and enter the correct GPA below.' });
                  if (/name|spelling/.test(desc))
                    hints.push({ field: 'student_name', hint: 'Student reported a name spelling error. Enter the correctly spelled name below.' });
                  if (/level|year/.test(desc))
                    hints.push({ field: 'level', hint: 'Student reported a level/year error. Enter the correct level below.' });
                  if (/grade|class|distinction/.test(desc))
                    hints.push({ field: 'grade', hint: 'Student reported a grade error. Enter the correct grade below.' });
                  return hints.length > 0 ? (
                    <div style={{ marginBottom: 14 }}>
                      {hints.map((h, i) => (
                        <div key={i} style={{ background: '#e3f2fd', border: '1px solid #90caf9', borderRadius: 8, padding: '10px 14px', marginBottom: 8, fontSize: 13, color: '#1565c0' }}>
                          🎯 <strong>System guidance:</strong> {h.hint}
                        </div>
                      ))}
                    </div>
                  ) : null;
                })()}

                <p style={{ fontWeight: 600, color: '#1a237e', marginBottom: 8 }}>
                  Enter Corrected Values (leave blank to keep existing):
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {[['student_name', 'Student Name'], ['program', 'Program'], ['level', 'Level'], ['gpa', 'GPA'], ['grade', 'Grade']].map(([field, label]) => {
                    const desc = (selected.description || '').toLowerCase();
                    const isHighlighted =
                      (field === 'program' && /program|stream|natural|social/.test(desc)) ||
                      (field === 'gpa' && /gpa|grade point/.test(desc)) ||
                      (field === 'student_name' && /name|spelling/.test(desc)) ||
                      (field === 'level' && /level|year/.test(desc)) ||
                      (field === 'grade' && /grade|class|distinction/.test(desc));
                    return (
                      <div className="form-group" key={field} style={isHighlighted ? { border: '2px solid #1565c0', borderRadius: 8, padding: 8 } : {}}>
                        <label style={{ color: isHighlighted ? '#1565c0' : undefined }}>
                          {label} {isHighlighted && <span style={{ fontSize: 11, background: '#1565c0', color: '#fff', borderRadius: 4, padding: '1px 6px', marginLeft: 4 }}>Reported error</span>}
                        </label>
                        <input type="text" value={updatedData[field]}
                          onChange={(e) => setUpdatedData(u => ({ ...u, [field]: e.target.value }))}
                          placeholder={`Corrected ${label.toLowerCase()}`}
                          style={isHighlighted ? { borderColor: '#1565c0' } : {}} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* REJECT */}
            {activeTab === 'reject' && (
              <div>
                <p style={{ fontSize: 13, color: '#555', marginBottom: 10 }}>Select the reason for rejection:</p>
                {REJECT_REASONS.map(r => (
                  <label key={r} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8, cursor: 'pointer', fontSize: 14 }}>
                    <input type="radio" name="cert_reject_reason" value={r}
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
                  {processing ? 'Processing...' : '✅ Approve & Update Certificate'}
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

export default Corrections;
