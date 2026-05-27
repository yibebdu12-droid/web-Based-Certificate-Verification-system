import { useState, useEffect } from 'react';
import adminService from '../../services/adminService';

const VerificationLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    result: ''
  });

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const response = await adminService.getVerificationLogs(filters);
      setLogs(response.data);
    } catch (error) {
      console.error('Failed to load logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    setLoading(true);
    loadLogs();
  };

  const getResultBadge = (result) => {
    const badges = {
      'SUCCESS': 'badge-success',
      'NOT_FOUND': 'badge-danger',
      'REVOKED': 'badge-warning',
      'EXPIRED': 'badge-warning'
    };
    return badges[result] || 'badge-info';
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h2>Verification Logs</h2>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '15px', alignItems: 'end' }}>
          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Result</label>
            <select
              value={filters.result}
              onChange={(e) => setFilters({ ...filters, result: e.target.value })}
            >
              <option value="">All</option>
              <option value="SUCCESS">Success</option>
              <option value="NOT_FOUND">Not Found</option>
              <option value="REVOKED">Revoked</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </div>
          <button onClick={handleFilter} className="btn btn-primary">
            Filter
          </button>
        </div>
      </div>

      {logs.length === 0 ? (
        <div className="card">
          <p>No verification logs found.</p>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Certificate ID</th>
              <th>Verifier</th>
              <th>Method</th>
              <th>Result</th>
              <th>IP Address</th>
              <th>Date/Time</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td>{log.certificate_id}</td>
                <td>{log.verifier_name || 'Public'}</td>
                <td>{log.verification_method}</td>
                <td>
                  <span className={`badge ${getResultBadge(log.verification_result)}`}>
                    {log.verification_result}
                  </span>
                </td>
                <td>{log.ip_address}</td>
                <td>{new Date(log.verified_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default VerificationLogs;
