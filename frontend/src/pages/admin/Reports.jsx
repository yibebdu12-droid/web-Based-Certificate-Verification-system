import { useState, useEffect } from 'react';
import adminService from '../../services/adminService';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const response = await adminService.getReports();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load reports:', error);
    } finally {
      setLoading(false);
    }
  };

  // --- Export as CSV ---
  const handleExportCSV = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Active Institutions', stats.active_institutions],
      ['Active Students', stats.active_students],
      ['Active Certificates', stats.active_certificates],
      ['Pending Submissions', stats.pending_submissions],
      ['Pending Corrections', stats.pending_corrections],
      ["Today's Verifications", stats.today_verifications],
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- Generate PDF via browser print ---
  const handleGeneratePDF = () => {
    const printContent = `
      <html>
        <head>
          <title>System Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 30px; color: #222; }
            h1 { color: #1a237e; border-bottom: 2px solid #1a237e; padding-bottom: 10px; }
            .date { color: #888; font-size: 13px; margin-bottom: 24px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #1a237e; color: white; padding: 10px 14px; text-align: left; }
            td { padding: 10px 14px; border-bottom: 1px solid #ddd; }
            tr:nth-child(even) td { background: #f5f5f5; }
            .footer { margin-top: 40px; font-size: 12px; color: #aaa; text-align: center; }
          </style>
        </head>
        <body>
          <h1>🎓 Certificate Verification System — Report</h1>
          <div class="date">Generated: ${new Date().toLocaleString()}</div>
          <table>
            <thead><tr><th>Metric</th><th>Value</th></tr></thead>
            <tbody>
              <tr><td>Active Institutions</td><td>${stats.active_institutions}</td></tr>
              <tr><td>Active Students</td><td>${stats.active_students}</td></tr>
              <tr><td>Active Certificates</td><td>${stats.active_certificates}</td></tr>
              <tr><td>Pending Submissions</td><td>${stats.pending_submissions}</td></tr>
              <tr><td>Pending Corrections</td><td>${stats.pending_corrections}</td></tr>
              <tr><td>Today's Verifications</td><td>${stats.today_verifications}</td></tr>
            </tbody>
          </table>
          <div class="footer">Certificate Verification System — Confidential</div>
        </body>
      </html>
    `;
    const win = window.open('', '_blank');
    win.document.write(printContent);
    win.document.close();
    win.focus();
    win.print();
  };

  // --- Download Statistics as JSON ---
  const handleDownloadStats = () => {
    const data = {
      generated_at: new Date().toISOString(),
      statistics: {
        active_institutions: stats.active_institutions,
        active_students: stats.active_students,
        active_certificates: stats.active_certificates,
        pending_submissions: stats.pending_submissions,
        pending_corrections: stats.pending_corrections,
        today_verifications: stats.today_verifications,
      }
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `statistics-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!stats) return <div>No data available</div>;

  const statCards = [
    { label: 'Active Institutions', value: stats.active_institutions, bg: '#e3f2fd', color: '#1976d2' },
    { label: 'Active Students',     value: stats.active_students,     bg: '#e8f5e9', color: '#388e3c' },
    { label: 'Active Certificates', value: stats.active_certificates, bg: '#f3e5f5', color: '#7b1fa2' },
    { label: 'Pending Submissions', value: stats.pending_submissions, bg: '#fff3e0', color: '#f57c00' },
    { label: 'Pending Corrections', value: stats.pending_corrections, bg: '#fce4ec', color: '#c2185b' },
    { label: "Today's Verifications", value: stats.today_verifications, bg: '#e0f2f1', color: '#00796b' },
  ];

  return (
    <div className="container">
      <h2>System Reports</h2>

      <div className="card">
        <h3>System Overview</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
          {statCards.map((s) => (
            <div key={s.label} style={{ padding: '20px', background: s.bg, borderRadius: '8px' }}>
              <h4 style={{ margin: 0, fontSize: '32px', color: s.color }}>{s.value ?? 0}</h4>
              <p style={{ margin: '5px 0 0', color: '#666', fontSize: '14px' }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: '20px' }}>
        <h3>Quick Actions</h3>
        <p style={{ color: '#888', fontSize: '13px', marginTop: '6px', marginBottom: '16px' }}>
          Export or download the current system statistics.
        </p>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={handleExportCSV}>
            📊 Export as CSV
          </button>
          <button className="btn btn-success" onClick={handleGeneratePDF}>
            📄 Generate PDF Report
          </button>
          <button
            className="btn"
            style={{ background: '#6c757d', color: 'white' }}
            onClick={handleDownloadStats}
          >
            💾 Download Statistics (JSON)
          </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;
