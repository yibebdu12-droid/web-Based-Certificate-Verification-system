import { useState, useEffect } from 'react';
import adminService from '../../services/adminService';

// Auto-checks the system runs from the submission data
const runAutoChecks = (submission) => [
  {
    label: 'Student is registered and active',
    pass: !!submission.student_name && !!submission.student_code,
    detail: submission.student_name
      ? `${submission.student_name} (${submission.student_code})`
      : 'Student record missing',
  },
  {
    label: 'Institution is registered in the system',
    pass: !!submission.institution_name,
    detail: submission.institution_name || 'Institution not found',
  },
  {
    label: 'Program name is filled',
    pass: !!submission.program?.trim(),
    detail: submission.program || 'Program is empty',
  },
  {
    label: 'Level is filled',
    pass: !!submission.level?.trim(),
    detail: submission.level || 'Level is empty',
  },
  {
    label: 'Academic year is valid',
    pass: /^\d{4}(-\d{4})?$/.test(submission.academic_year || ''),
    detail: submission.academic_year || 'Academic year missing',
  },
  {
    label: 'GPA is within valid range (1.00 – 4.00)',
    pass: !submission.gpa || (parseFloat(submission.gpa) >= 1 && parseFloat(submission.gpa) <= 4),
    detail: submission.gpa ? `GPA: ${submission.gpa}` : 'No GPA (optional for non-degree)',
  },
  {
    label: 'No duplicate certificate already issued',
    pass: !submission.has_certificate,
    detail: submission.has_certificate
      ? '⚠️ A certificate already exists for this submission'
      : 'No existing certificate found',
  },
];

const REJECT_REASONS = [
  'Data looks incorrect or inconsistent',
  'Wrong program or level submitted',
  'Missing or invalid supporting documents',
  'Student is not properly registered',
  'Suspected duplicate or fraudulent submission',
];

const NEEDS_CORRECTION_REASONS = [
  'Minor errors in data (typo, wrong year)',
  'Supporting document missing but data is fine',
  'Incomplete fields that need to be filled',
];

const ReviewSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [autoChecks, setAutoChecks] = useState([]);
  const [reviewNotes, setReviewNotes] = useState('');
  const [selectedReason, setSelectedReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('auto');

  useEffect(() => { loadSubmissions(); }, []);

  const loadSubmissions = async () => {
    try {
      const response = await adminService.getSubmissions();
      setSubmissions(response.data);
    } catch (error) {
      console.error('Failed to load submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const openReview = (submission) => {
    setSelected(submission);
    const checks = runAutoChecks(submission);
    setAutoChecks(checks);
    setReviewNotes('');
    setSelectedReason('');

    // Auto-navigate based on check results
    const failed = checks.filter(c => !c.pass);
    const criticalFailed = checks.filter(c =>
      !c.pass && (
        c.label.includes('Student is registered') ||
        c.label.includes('Institution is registered') ||
        c.label.includes('duplicate certificate')
      )
    );

    if (failed.length === 0) {
      // All passed → go straight to Approve
      setActiveTab('approve');
    } else if (criticalFailed.length > 0) {
      // Critical failures → go to Reject
      setActiveTab('reject');
    } else {
      // Minor issues → go to Needs Correction
      setActiveTab('correction');
    }
  };

  const handleReview = async (status) => {
    if (!selected) return;

    // For approval: all auto-checks must pass
    if (status === 'APPROVED') {
      const failed = autoChecks.filter(c => !c.pass);
      if (failed.length > 0) {
        alert(`Cannot approve: ${failed.length} system check(s) failed. Fix the data first or reject.`);
        return;
      }
    }

    if ((status === 'REJECTED' || status === 'NEEDS_CORRECTION') && !selectedReason && !reviewNotes.trim()) {
      alert('Please select a reason or enter review notes.');
      return;
    }

    setProcessing(true);
    try {
      const notes = selectedReason
        ? `${selectedReason}${reviewNotes ? '. ' + reviewNotes : ''}`
        : reviewNotes;
      await adminService.updateSubmissionStatus({
        submission_id: selected.id,
        status,
        review_notes: notes
      });
      setSelected(null);
      loadSubmissions();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update submission');
    } finally {
      setProcessing(false);
    }
  };

  const allChecksPassed = autoChecks.every(c => c.pass);
  const failedCount = autoChecks.filter(c => !c.pass).length;

  const getStatusBadge = (s) => ({
    PENDING: 'badge-warning', UNDER_REVIEW: 'badge-info',
    APPROVED: 'badge-success', REJECTED: 'badge-danger', NEEDS_CORRECTION: 'badge-warning'
  })[s] || 'badge-info';

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h2>Review Academic Submissions</h2>

      {submissions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: '#888' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
          <p>No pending submissions.</p>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Student</th><th>Institution</th><th>Academic Year</th>
              <th>Program</th><th>GPA</th><th>Status</th><th>Submitted</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map(s => (
              <tr key={s.id}>
                <td>{s.student_name}</td>
                <td>{s.institution_name}</td>
                <td>{s.academic_year}</td>
                <td>{s.program}</td>
                <td>{s.gpa || '—'}</td>
                <td><span className={`badge ${getStatusBadge(s.status)}`}>{s.status}</span></td>
                <td>{new Date(s.submitted_at).toLocaleDateString()}</td>
                <td>
                  {s.status === 'PENDING' || s.status === 'UNDER_REVIEW' ? (
                    <button onClick={() => openReview(s)} className="btn btn-primary"
                      style={{ padding: '5px 10px', fontSize: 12 }}>Review</button>
                  ) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Review Modal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ maxWidth: 660, width: '92%', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ color: '#1a237e', marginBottom: 16 }}>📋 Review Submission</h3>

            {/* Submission details */}
            <div style={{ background: '#f0f4ff', borderRadius: 8, padding: '14px 16px', marginBottom: 16 }}>
              {[
                ['Student',       selected.student_name],
                ['Institution',   selected.institution_name],
                ['Academic Year', selected.academic_year],
                ['Program',       selected.program],
                ['Level',         selected.level],
                ['GPA',           selected.gpa || '—'],
                ['Credits',       selected.total_credits || '—'],
                ['Submitted',     new Date(selected.submitted_at).toLocaleDateString()],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', gap: 8, marginBottom: 5, fontSize: 14 }}>
                  <span style={{ color: '#555', width: 120, flexShrink: 0 }}>{label}:</span>
                  <span style={{ fontWeight: 600 }}>{val}</span>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
              {[
                { key: 'auto',       label: `🤖 System Checks ${allChecksPassed ? '✅' : `(${failedCount} ❌)`}` },
                { key: 'approve',    label: '✅ Approve' },
                { key: 'reject',     label: '❌ Reject' },
                { key: 'correction', label: '⚠️ Needs Fix' },
              ].map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  style={{
                    flex: 1, padding: '7px 4px', border: 'none', borderRadius: 6,
                    cursor: 'pointer', fontSize: 12, fontWeight: 600,
                    background: activeTab === tab.key
                      ? (tab.key === 'approve' ? '#2e7d32' : tab.key === 'reject' ? '#c62828' : tab.key === 'correction' ? '#e65100' : '#1565c0')
                      : '#eee',
                    color: activeTab === tab.key ? '#fff' : '#555'
                  }}>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* AUTO-NAVIGATION BANNER */}
            {activeTab !== 'auto' && (
              <div style={{
                background: allChecksPassed ? '#e8f5e9' : autoChecks.filter(c => !c.pass && (c.label.includes('Student is registered') || c.label.includes('Institution is registered') || c.label.includes('duplicate'))).length > 0 ? '#fdecea' : '#fff8e1',
                border: `1px solid ${allChecksPassed ? '#c8e6c9' : autoChecks.filter(c => !c.pass && (c.label.includes('Student is registered') || c.label.includes('Institution is registered') || c.label.includes('duplicate'))).length > 0 ? '#ffcdd2' : '#ffe082'}`,
                borderRadius: 8, padding: '10px 14px', marginBottom: 14, fontSize: 13
              }}>
                {allChecksPassed
                  ? '🤖 System navigated here automatically — all checks passed. Ready to approve.'
                  : autoChecks.filter(c => !c.pass && (c.label.includes('Student is registered') || c.label.includes('Institution is registered') || c.label.includes('duplicate'))).length > 0
                    ? '🤖 System navigated here automatically — critical checks failed. Rejection recommended.'
                    : '🤖 System navigated here automatically — minor issues found. Send back for correction.'}
                <button onClick={() => setActiveTab('auto')}
                  style={{ marginLeft: 10, background: 'none', border: 'none', cursor: 'pointer', color: '#1565c0', fontSize: 12, fontWeight: 600, textDecoration: 'underline' }}>
                  View checks
                </button>
              </div>
            )}

            {/* AUTO CHECKS TAB */}
            {activeTab === 'auto' && (
              <div>
                <div style={{
                  background: allChecksPassed ? '#e8f5e9' : '#fdecea',
                  border: `1px solid ${allChecksPassed ? '#c8e6c9' : '#ffcdd2'}`,
                  borderRadius: 8, padding: '12px 16px', marginBottom: 14
                }}>
                  <p style={{ fontWeight: 700, color: allChecksPassed ? '#2e7d32' : '#c62828', fontSize: 14 }}>
                    {allChecksPassed
                      ? '✅ All system checks passed — submission is ready for approval'
                      : `❌ ${failedCount} check(s) failed — review before approving`}
                  </p>
                </div>

                {autoChecks.map((check, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10,
                    padding: '10px 14px', marginBottom: 6, borderRadius: 8,
                    background: check.pass ? '#f0fdf4' : '#fef2f2',
                    border: `1px solid ${check.pass ? '#bbf7d0' : '#fecaca'}`
                  }}>
                    <span style={{ fontSize: 18, flexShrink: 0 }}>{check.pass ? '✅' : '❌'}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13, color: check.pass ? '#166534' : '#991b1b' }}>
                        {check.label}
                      </div>
                      <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{check.detail}</div>
                    </div>
                  </div>
                ))}

                <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 12 }}>
                  These checks are run automatically by the system. Switch to the Approve/Reject tabs to take action.
                </p>
              </div>
            )}

            {/* APPROVE TAB */}
            {activeTab === 'approve' && (
              <div>
                {!allChecksPassed ? (
                  <div style={{ background: '#fdecea', borderRadius: 8, padding: '14px 16px', marginBottom: 12 }}>
                    <p style={{ color: '#c62828', fontWeight: 700, fontSize: 14 }}>
                      ❌ Cannot approve — {failedCount} system check(s) failed
                    </p>
                    <p style={{ fontSize: 13, color: '#555', marginTop: 6 }}>
                      Go to the System Checks tab to see what failed. Fix the data or reject the submission.
                    </p>
                  </div>
                ) : (
                  <div style={{ background: '#e8f5e9', borderRadius: 8, padding: '14px 16px', marginBottom: 12 }}>
                    <p style={{ color: '#2e7d32', fontWeight: 700, fontSize: 14 }}>
                      ✅ All system checks passed — ready to approve
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* REJECT TAB */}
            {activeTab === 'reject' && (
              <div>
                <p style={{ fontSize: 13, color: '#555', marginBottom: 10 }}>Select the reason for rejection:</p>
                {REJECT_REASONS.map(r => (
                  <label key={r} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8, cursor: 'pointer', fontSize: 14 }}>
                    <input type="radio" name="reject_reason" value={r}
                      checked={selectedReason === r} onChange={() => setSelectedReason(r)} style={{ marginTop: 2 }} />
                    {r}
                  </label>
                ))}
              </div>
            )}

            {/* NEEDS CORRECTION TAB */}
            {activeTab === 'correction' && (
              <div>
                <p style={{ fontSize: 13, color: '#555', marginBottom: 10 }}>Select the correction needed:</p>
                {NEEDS_CORRECTION_REASONS.map(r => (
                  <label key={r} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8, cursor: 'pointer', fontSize: 14 }}>
                    <input type="radio" name="correction_reason" value={r}
                      checked={selectedReason === r} onChange={() => setSelectedReason(r)} style={{ marginTop: 2 }} />
                    {r}
                  </label>
                ))}
              </div>
            )}

            {/* Notes */}
            <div className="form-group" style={{ marginTop: 14 }}>
              <label>Notes to Institution {activeTab === 'approve' ? '(Optional)' : ''}</label>
              <textarea value={reviewNotes} onChange={(e) => setReviewNotes(e.target.value)}
                rows="3" placeholder="Enter any notes for the institution..." />
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              {activeTab === 'approve' && (
                <button onClick={() => handleReview('APPROVED')} className="btn btn-success"
                  disabled={processing || !allChecksPassed}>
                  {processing ? 'Processing...' : '✅ Approve Submission'}
                </button>
              )}
              {activeTab === 'reject' && (
                <button onClick={() => handleReview('REJECTED')} className="btn btn-danger" disabled={processing}>
                  {processing ? 'Processing...' : '❌ Reject Submission'}
                </button>
              )}
              {activeTab === 'correction' && (
                <button onClick={() => handleReview('NEEDS_CORRECTION')}
                  className="btn" style={{ background: '#e65100', color: '#fff' }} disabled={processing}>
                  {processing ? 'Processing...' : '⚠️ Send for Correction'}
                </button>
              )}
              <button onClick={() => setSelected(null)} className="btn"
                style={{ background: '#6c757d', color: '#fff' }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewSubmissions;
