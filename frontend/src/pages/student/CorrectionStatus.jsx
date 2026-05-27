import { useState, useEffect } from 'react';
import studentService from '../../services/studentService';

const STATUS_INFO = {
  PENDING:      { color: '#e65100', bg: '#fff3e0', icon: '⏳', label: 'Pending',      desc: 'Waiting to be reviewed.' },
  UNDER_REVIEW: { color: '#1565c0', bg: '#e3f2fd', icon: '🔍', label: 'Under Review', desc: 'Currently being reviewed.' },
  APPROVED:     { color: '#2e7d32', bg: '#e8f5e9', icon: '✅', label: 'Approved',     desc: 'Approved and record updated.' },
  REJECTED:     { color: '#c62828', bg: '#fdecea', icon: '❌', label: 'Rejected',     desc: 'Rejected. See response below.' },
};

const CorrectionStatus = () => {
  const [corrections, setCorrections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentService.getCorrectionStatus()
      .then(r => setCorrections(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h2>My Correction Requests</h2>

      {corrections.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: '#888' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
          <p style={{ fontSize: 16 }}>No correction requests yet.</p>
          <p style={{ fontSize: 13, marginTop: 8 }}>
            Found an error? Go to <strong>Request Correction</strong> in the sidebar.
          </p>
        </div>
      ) : corrections.map((c) => {
        const info = STATUS_INFO[c.status] || STATUS_INFO.PENDING;
        return (
          <div key={c.id} className="card" style={{ marginBottom: 20, borderLeft: `4px solid ${info.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 24 }}>{info.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>
                    {c.correction_type === 'ACADEMIC' ? 'Academic Record Correction' : 'Certificate Correction'}
                  </div>
                  <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>
                    Submitted: {new Date(c.submitted_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div style={{ background: info.bg, color: info.color, padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700 }}>
                {info.label}
              </div>
            </div>

            <div style={{ background: info.bg, borderRadius: 6, padding: '10px 14px', marginBottom: 14, fontSize: 13, color: info.color }}>
              {info.desc}
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: '#555', marginBottom: 4 }}>Your reported error:</div>
              <div style={{ fontSize: 14, background: '#f8f9ff', padding: '10px 14px', borderRadius: 6 }}>{c.description}</div>
            </div>

            {c.attachment_path && (
              <a href={`http://localhost:5000${c.attachment_path}`} target="_blank" rel="noreferrer"
                style={{ fontSize: 13, color: '#1565c0', display: 'block', marginBottom: 12 }}>
                📎 View attached document
              </a>
            )}

            {c.response_notes && (
              <div style={{
                background: c.status === 'APPROVED' ? '#e8f5e9' : '#fdecea',
                border: `1px solid ${c.status === 'APPROVED' ? '#c8e6c9' : '#ffcdd2'}`,
                borderRadius: 6, padding: '12px 14px', marginBottom: 12
              }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: c.status === 'APPROVED' ? '#2e7d32' : '#c62828' }}>
                  {c.status === 'APPROVED' ? '✅ Reviewer response:' : '❌ Reason for rejection:'}
                </div>
                <div style={{ fontSize: 14 }}>{c.response_notes}</div>
              </div>
            )}

            {c.handled_at && (
              <div style={{ fontSize: 12, color: '#888' }}>
                Reviewed on {new Date(c.handled_at).toLocaleDateString()}
                {c.handled_by_name ? ` by ${c.handled_by_name}` : ''}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default CorrectionStatus;
