import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import schoolService from '../../services/schoolService';
import authService from '../../services/authService';

// Bar chart
const BarChart = ({ data, color }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 110, padding: '0 4px' }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#374151' }}>{d.value}</span>
          <div style={{
            width: '100%', borderRadius: '4px 4px 0 0', background: color,
            height: `${Math.max((d.value / max) * 85, d.value > 0 ? 8 : 2)}px`,
            transition: 'height 0.4s ease', minHeight: 2
          }} />
          <span style={{ fontSize: 10, color: '#9ca3af', textAlign: 'center', lineHeight: 1.2 }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
};

const QUICK_LINKS = [
  { label: 'Register Student',   icon: '➕', link: '/school/register-student', color: '#1565c0' },
  { label: 'Submit Academic Data', icon: '📤', link: '/school/submit-academic', color: '#2e7d32' },
  { label: 'Students List',      icon: '👥', link: '/school/students',         color: '#6a1b9a' },
  { label: 'Submission Status',  icon: '📋', link: '/school/submission-status', color: '#e65100' },
  { label: 'Corrections',        icon: '✏️', link: '/school/corrections',      color: '#c62828' },
];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [institution, setInstitution] = useState(null);
  const [loading, setLoading] = useState(true);
  const user = authService.getCurrentUser();

  useEffect(() => { loadDashboard(); }, []);

  const loadDashboard = async () => {
    try {
      const [studentsRes, submissionsRes, correctionsRes, instRes] = await Promise.all([
        schoolService.getStudentsList(),
        schoolService.getSubmissionStatus(),
        schoolService.getCorrections(),
        schoolService.getInstitutionInfo(),
      ]);

      const subs = submissionsRes.data || [];
      const cors = correctionsRes.data || [];

      setStats({
        total_students:      studentsRes.data.length,
        pending_submissions: subs.filter(s => s.status === 'PENDING').length,
        approved_submissions: subs.filter(s => s.status === 'APPROVED').length,
        rejected_submissions: subs.filter(s => s.status === 'REJECTED').length,
        needs_correction:    subs.filter(s => s.status === 'NEEDS_CORRECTION').length,
        total_submissions:   subs.length,
        pending_corrections: cors.filter(c => c.status === 'PENDING').length,
        total_corrections:   cors.length,
      });
      setInstitution(instRes.data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (!stats) return (
    <div className="container">
      <h2>Institution Dashboard</h2>
      <div className="card" style={{ textAlign: 'center', padding: 40, color: '#888' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
        <p>Could not load dashboard. Make sure the backend is running.</p>
      </div>
    </div>
  );

  const barData = [
    { label: 'Students',   value: stats.total_students },
    { label: 'Pending',    value: stats.pending_submissions },
    { label: 'Approved',   value: stats.approved_submissions },
    { label: 'Rejected',   value: stats.rejected_submissions },
    { label: 'Correction', value: stats.needs_correction },
    { label: 'Corrections', value: stats.total_corrections },
  ];

  const STAT_CARDS = [
    { label: 'Total Students',       value: stats.total_students,       icon: '👥', color: '#1565c0', bg: '#e3f2fd', link: '/school/students' },
    { label: 'Total Submissions',    value: stats.total_submissions,    icon: '📤', color: '#2e7d32', bg: '#e8f5e9', link: '/school/submission-status' },
    { label: 'Pending Submissions',  value: stats.pending_submissions,  icon: '⏳', color: '#e65100', bg: '#fff3e0', link: '/school/submission-status' },
    { label: 'Approved Submissions', value: stats.approved_submissions, icon: '✅', color: '#2e7d32', bg: '#e8f5e9', link: '/school/submission-status' },
    { label: 'Needs Correction',     value: stats.needs_correction,     icon: '⚠️', color: '#f57c00', bg: '#fff8e1', link: '/school/submission-status' },
    { label: 'Pending Corrections',  value: stats.pending_corrections,  icon: '✏️', color: '#c62828', bg: '#fdecea', link: '/school/corrections' },
  ];

  return (
    <div className="container">
      {/* Institution banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1a237e, #1565c0)',
        borderRadius: 14, padding: '24px 28px', marginBottom: 24,
        display: 'flex', alignItems: 'center', gap: 20, color: '#fff'
      }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          background: 'rgba(255,255,255,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, flexShrink: 0, border: '2px solid rgba(255,255,255,0.3)'
        }}>🏫</div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>
            {institution?.name || 'Institution Dashboard'}
          </div>
          <div style={{ fontSize: 13, opacity: 0.8, marginTop: 3 }}>
            {institution?.type} · Code: {institution?.code} · Logged in as: {user?.full_name}
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16, marginBottom: 24 }}>
        {STAT_CARDS.map(card => (
          <Link key={card.label} to={card.link} style={{ textDecoration: 'none' }}>
            <div className="card" style={{
              background: card.bg, border: `1px solid ${card.color}22`,
              cursor: 'pointer', marginBottom: 0, transition: 'transform 0.18s, box-shadow 0.18s'
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
            >
              <div style={{ fontSize: 30, marginBottom: 8 }}>{card.icon}</div>
              <div style={{ fontSize: 30, fontWeight: 800, color: card.color, lineHeight: 1 }}>{card.value}</div>
              <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4, fontWeight: 600 }}>{card.label}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>

        {/* Bar chart */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginBottom: 16 }}>📊 Submission Overview</h3>
          <BarChart data={barData} color="linear-gradient(180deg,#1565c0,#1a237e)" />
          <p style={{ fontSize: 11, color: '#9ca3af', textAlign: 'center', marginTop: 8 }}>
            Current counts across all modules
          </p>
        </div>

        {/* Submission breakdown */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginBottom: 14 }}>📋 Submission Breakdown</h3>
          {[
            { label: 'Pending Review',   value: stats.pending_submissions,  color: '#e65100', bg: '#fff3e0' },
            { label: 'Approved',         value: stats.approved_submissions, color: '#2e7d32', bg: '#e8f5e9' },
            { label: 'Rejected',         value: stats.rejected_submissions, color: '#c62828', bg: '#fdecea' },
            { label: 'Needs Correction', value: stats.needs_correction,     color: '#f57c00', bg: '#fff8e1' },
          ].map(item => (
            <div key={item.label} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: item.bg, borderRadius: 8, padding: '10px 14px', marginBottom: 8,
              border: `1px solid ${item.color}33`
            }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{item.label}</span>
              <span style={{
                background: item.color, color: '#fff',
                borderRadius: 20, padding: '2px 12px', fontSize: 13, fontWeight: 800
              }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Action needed + quick links */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Action needed */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginBottom: 14 }}>⚡ Action Required</h3>
          {stats.needs_correction > 0 && (
            <Link to="/school/submission-status" style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: '#fff8e1', borderRadius: 8, padding: '12px 16px', marginBottom: 10,
                border: '1px solid #ffe082', cursor: 'pointer'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20 }}>⚠️</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Submissions Needing Correction</span>
                </div>
                <span style={{ background: '#f57c00', color: '#fff', borderRadius: 20, padding: '2px 12px', fontSize: 14, fontWeight: 800 }}>
                  {stats.needs_correction}
                </span>
              </div>
            </Link>
          )}
          {stats.pending_corrections > 0 && (
            <Link to="/school/corrections" style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: '#fdecea', borderRadius: 8, padding: '12px 16px', marginBottom: 10,
                border: '1px solid #ffcdd2', cursor: 'pointer'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20 }}>✏️</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Student Correction Requests</span>
                </div>
                <span style={{ background: '#c62828', color: '#fff', borderRadius: 20, padding: '2px 12px', fontSize: 14, fontWeight: 800 }}>
                  {stats.pending_corrections}
                </span>
              </div>
            </Link>
          )}
          {stats.needs_correction === 0 && stats.pending_corrections === 0 && (
            <div style={{ textAlign: 'center', color: '#2e7d32', padding: '16px 0', fontSize: 14 }}>
              ✅ All caught up — no pending actions
            </div>
          )}
          {stats.total_students === 0 && (
            <div style={{ marginTop: 10, background: '#e3f2fd', borderRadius: 8, padding: '12px 14px', fontSize: 13, color: '#1565c0' }}>
              👥 No students registered yet. Start by registering students.
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginBottom: 14 }}>🔗 Quick Actions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {QUICK_LINKS.map(q => (
              <Link key={q.label} to={q.link} style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '10px 12px', borderRadius: 8,
                  border: `1.5px solid ${q.color}33`, background: `${q.color}0a`,
                  cursor: 'pointer', transition: 'background 0.18s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = `${q.color}18`}
                onMouseLeave={e => e.currentTarget.style.background = `${q.color}0a`}
                >
                  <span style={{ fontSize: 18 }}>{q.icon}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: q.color }}>{q.label}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
