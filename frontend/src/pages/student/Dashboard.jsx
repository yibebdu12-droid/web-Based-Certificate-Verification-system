import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import studentService from '../../services/studentService';
import authService from '../../services/authService';

// Reusable donut chart
const DonutChart = ({ value, total, color, label }) => {
  const pct = total > 0 ? value / total : 0;
  const r = 34, circ = 2 * Math.PI * r;
  const dash = pct * circ;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <svg width="84" height="84" viewBox="0 0 84 84">
        <circle cx="42" cy="42" r={r} fill="none" stroke="#e8eaf6" strokeWidth="9" />
        <circle cx="42" cy="42" r={r} fill="none" stroke={color} strokeWidth="9"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          transform="rotate(-90 42 42)" style={{ transition: 'stroke-dasharray 0.6s ease' }} />
        <text x="42" y="46" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1a237e">{value}</text>
      </svg>
      <span style={{ fontSize: 11, color: '#6b7280', textAlign: 'center' }}>{label}</span>
    </div>
  );
};

const STAT_CARDS = [
  { key: 'total_submissions', label: 'Academic Submissions', icon: '📋', color: '#1565c0', bg: '#e3f2fd', link: '/student/academic-status' },
  { key: 'total_certificates', label: 'Active Certificates',  icon: '🎓', color: '#2e7d32', bg: '#e8f5e9', link: '/student/certificates' },
  { key: 'pending_corrections', label: 'Pending Corrections', icon: '✏️', color: '#e65100', bg: '#fff3e0', link: '/student/correction-status' },
];

const QUICK_LINKS = [
  { label: 'My Profile',         icon: '👤', link: '/student/profile',            color: '#1565c0' },
  { label: 'Academic Status',    icon: '📋', link: '/student/academic-status',    color: '#6a1b9a' },
  { label: 'My Certificates',    icon: '🎓', link: '/student/certificates',       color: '#2e7d32' },
  { label: 'Request Correction', icon: '✏️', link: '/student/request-correction', color: '#e65100' },
  { label: 'Correction Status',  icon: '📊', link: '/student/correction-status',  color: '#c62828' },
];

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const user = authService.getCurrentUser();

  useEffect(() => { loadDashboard(); }, []);

  const loadDashboard = async () => {
    try {
      const response = await studentService.getDashboard();
      setData(response.data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;

  if (!data) return (
    <div className="container">
      <h2>Student Dashboard</h2>
      <div className="card" style={{ textAlign: 'center', padding: 40, color: '#888' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
        <p style={{ fontSize: 16 }}>No student record found for your account.</p>
        <p style={{ fontSize: 13, marginTop: 8 }}>Please contact your institution to register your student profile.</p>
      </div>
    </div>
  );

  const { student, stats } = data;
  const total = stats.total_submissions + stats.total_certificates + stats.pending_corrections;

  return (
    <div className="container">
      {/* Welcome banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1a237e, #1565c0)',
        borderRadius: 14, padding: '24px 28px', marginBottom: 24,
        display: 'flex', alignItems: 'center', gap: 20, color: '#fff'
      }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          background: 'rgba(255,255,255,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, fontWeight: 800, flexShrink: 0, border: '2px solid rgba(255,255,255,0.3)'
        }}>
          {user?.full_name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>Welcome, {user?.full_name}</div>
          <div style={{ fontSize: 13, opacity: 0.8, marginTop: 3 }}>
            {student.program} · {student.level} · ID: {student.student_id}
          </div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <span className={`badge badge-${student.status === 'ACTIVE' ? 'success' : 'warning'}`}
            style={{ fontSize: 12, padding: '5px 14px' }}>
            {student.status}
          </span>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
        {STAT_CARDS.map(card => (
          <Link key={card.key} to={card.link} style={{ textDecoration: 'none' }}>
            <div className="card" style={{
              background: card.bg, border: `1px solid ${card.color}22`,
              cursor: 'pointer', marginBottom: 0, transition: 'transform 0.18s, box-shadow 0.18s'
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
            >
              <div style={{ fontSize: 32, marginBottom: 8 }}>{card.icon}</div>
              <div style={{ fontSize: 32, fontWeight: 800, color: card.color, lineHeight: 1 }}>
                {stats[card.key] ?? 0}
              </div>
              <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4, fontWeight: 600 }}>{card.label}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Charts + info row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>

        {/* Donut distribution */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginBottom: 16 }}>🎯 My Activity</h3>
          <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 12 }}>
            <DonutChart value={stats.total_submissions}  total={total} color="#1565c0" label="Submissions" />
            <DonutChart value={stats.total_certificates} total={total} color="#2e7d32" label="Certificates" />
            <DonutChart value={stats.pending_corrections} total={total} color="#e65100" label="Corrections" />
          </div>
        </div>

        {/* Student info */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginBottom: 14 }}>🎓 My Academic Info</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              ['Student ID',      student.student_id],
              ['Program',         student.program],
              ['Level',           student.level],
              ['Enrollment',      student.enrollment_date ? new Date(student.enrollment_date).toLocaleDateString() : '—'],
              ['Gender',          student.gender],
              ['Status',          student.status],
            ].map(([label, val]) => (
              <div key={label} style={{ background: '#f8f9ff', borderRadius: 8, padding: '10px 12px' }}>
                <div style={{ fontSize: 10, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
                <div style={{ fontWeight: 700, fontSize: 13, marginTop: 3, color: '#1e2a3a' }}>{val || '—'}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action needed + quick links */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Action needed */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginBottom: 14 }}>⚡ Action Required</h3>
          {stats.pending_corrections > 0 ? (
            <Link to="/student/correction-status" style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: '#fff3e0', borderRadius: 8, padding: '12px 16px',
                border: '1px solid #ffe0b2', cursor: 'pointer'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20 }}>✏️</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Pending Correction Requests</span>
                </div>
                <span style={{ background: '#e65100', color: '#fff', borderRadius: 20, padding: '2px 12px', fontSize: 14, fontWeight: 800 }}>
                  {stats.pending_corrections}
                </span>
              </div>
            </Link>
          ) : (
            <div style={{ textAlign: 'center', color: '#2e7d32', padding: '16px 0', fontSize: 14 }}>
              ✅ No pending actions
            </div>
          )}
          {stats.total_certificates === 0 && stats.total_submissions > 0 && (
            <div style={{ marginTop: 10, background: '#e3f2fd', borderRadius: 8, padding: '12px 16px', fontSize: 13, color: '#1565c0' }}>
              📋 You have {stats.total_submissions} submission(s). Waiting for admin to issue your certificate.
            </div>
          )}
          {stats.total_submissions === 0 && (
            <div style={{ marginTop: 10, background: '#f3e5f5', borderRadius: 8, padding: '12px 16px', fontSize: 13, color: '#6a1b9a' }}>
              📭 No academic submissions yet. Your institution will submit your data.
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
