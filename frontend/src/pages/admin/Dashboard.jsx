import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';

// Simple bar chart using pure CSS/HTML — no library needed
const BarChart = ({ data, color }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120, padding: '0 4px' }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#374151' }}>{d.value}</span>
          <div style={{
            width: '100%', borderRadius: '4px 4px 0 0',
            background: color,
            height: `${Math.max((d.value / max) * 90, d.value > 0 ? 8 : 2)}px`,
            transition: 'height 0.4s ease',
            minHeight: 2
          }} />
          <span style={{ fontSize: 10, color: '#9ca3af', textAlign: 'center', lineHeight: 1.2 }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
};

// Donut chart using SVG
const DonutChart = ({ value, total, color, label }) => {
  const pct = total > 0 ? (value / total) : 0;
  const r = 36;
  const circ = 2 * Math.PI * r;
  const dash = pct * circ;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <svg width="90" height="90" viewBox="0 0 90 90">
        <circle cx="45" cy="45" r={r} fill="none" stroke="#e8eaf6" strokeWidth="10" />
        <circle cx="45" cy="45" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          transform="rotate(-90 45 45)" style={{ transition: 'stroke-dasharray 0.6s ease' }} />
        <text x="45" y="49" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1a237e">
          {value}
        </text>
      </svg>
      <span style={{ fontSize: 12, color: '#6b7280', textAlign: 'center' }}>{label}</span>
    </div>
  );
};

const STAT_CARDS = [
  { key: 'active_institutions', label: 'Active Institutions', icon: '🏫', color: '#1565c0', bg: '#e3f2fd', link: '/admin/institutions' },
  { key: 'active_students',     label: 'Active Students',     icon: '🎓', color: '#2e7d32', bg: '#e8f5e9', link: '/admin/users' },
  { key: 'active_certificates', label: 'Certificates Issued', icon: '📜', color: '#6a1b9a', bg: '#f3e5f5', link: '/admin/issue-certificate' },
  { key: 'pending_submissions', label: 'Pending Submissions', icon: '📋', color: '#e65100', bg: '#fff3e0', link: '/admin/review-submissions' },
  { key: 'pending_corrections', label: 'Pending Corrections', icon: '✏️', color: '#c62828', bg: '#fdecea', link: '/admin/corrections' },
  { key: 'today_verifications', label: "Today's Verifications", icon: '🔍', color: '#00796b', bg: '#e0f2f1', link: '/admin/verification-logs' },
];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadDashboard(); }, []);

  const loadDashboard = async () => {
    try {
      const response = await adminService.getReports();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (!stats) return (
    <div className="container">
      <h2>Admin Dashboard</h2>
      <div className="card" style={{ textAlign: 'center', padding: 40, color: '#888' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
        <p>Could not load dashboard. Make sure the backend is running on port 5000.</p>
      </div>
    </div>
  );

  const barData = [
    { label: 'Institutions', value: stats.active_institutions },
    { label: 'Students',     value: stats.active_students },
    { label: 'Certificates', value: stats.active_certificates },
    { label: 'Submissions',  value: stats.pending_submissions },
    { label: 'Corrections',  value: stats.pending_corrections },
    { label: 'Verifications',value: stats.today_verifications },
  ];

  const total = stats.active_institutions + stats.active_students + stats.active_certificates;

  return (
    <div className="container">
      <h2>Admin Dashboard</h2>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
        {STAT_CARDS.map(card => (
          <Link key={card.key} to={card.link} style={{ textDecoration: 'none' }}>
            <div className="card" style={{
              background: card.bg, border: `1px solid ${card.color}22`,
              cursor: 'pointer', transition: 'transform 0.18s, box-shadow 0.18s',
              marginBottom: 0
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

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>

        {/* Bar chart */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginBottom: 16 }}>📊 System Overview</h3>
          <BarChart data={barData} color="linear-gradient(180deg,#1565c0,#1a237e)" />
          <p style={{ fontSize: 11, color: '#9ca3af', textAlign: 'center', marginTop: 8 }}>
            Current counts across all system modules
          </p>
        </div>

        {/* Donut charts */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginBottom: 16 }}>🎯 Distribution</h3>
          <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 12 }}>
            <DonutChart value={stats.active_institutions} total={total} color="#1565c0" label="Institutions" />
            <DonutChart value={stats.active_students}     total={total} color="#2e7d32" label="Students" />
            <DonutChart value={stats.active_certificates} total={total} color="#6a1b9a" label="Certificates" />
          </div>
        </div>
      </div>

      {/* Action needed + activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Action needed */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginBottom: 14 }}>⚡ Action Required</h3>
          {[
            { label: 'Pending Submissions to Review', value: stats.pending_submissions, color: '#e65100', bg: '#fff3e0', link: '/admin/review-submissions', icon: '📋' },
            { label: 'Pending Corrections to Handle', value: stats.pending_corrections, color: '#c62828', bg: '#fdecea', link: '/admin/corrections', icon: '✏️' },
          ].map(item => (
            <Link key={item.label} to={item.link} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: item.bg, borderRadius: 8, padding: '12px 16px', marginBottom: 10,
                border: `1px solid ${item.color}33`, cursor: 'pointer'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20 }}>{item.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{item.label}</span>
                </div>
                <span style={{
                  background: item.color, color: '#fff',
                  borderRadius: 20, padding: '2px 12px', fontSize: 14, fontWeight: 800
                }}>{item.value}</span>
              </div>
            </Link>
          ))}
          {stats.pending_submissions === 0 && stats.pending_corrections === 0 && (
            <div style={{ textAlign: 'center', color: '#2e7d32', padding: '16px 0', fontSize: 14 }}>
              ✅ All caught up — no pending actions
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginBottom: 14 }}>🔗 Quick Actions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { label: 'Review Submissions', icon: '📋', link: '/admin/review-submissions', color: '#1565c0' },
              { label: 'Issue Certificate',  icon: '📜', link: '/admin/issue-certificate',  color: '#6a1b9a' },
              { label: 'Manage Users',       icon: '👥', link: '/admin/users',              color: '#2e7d32' },
              { label: 'Institutions',       icon: '🏫', link: '/admin/institutions',       color: '#e65100' },
              { label: 'Corrections',        icon: '✏️', link: '/admin/corrections',        color: '#c62828' },
              { label: 'Reports',            icon: '📊', link: '/admin/reports',            color: '#00796b' },
            ].map(q => (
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
