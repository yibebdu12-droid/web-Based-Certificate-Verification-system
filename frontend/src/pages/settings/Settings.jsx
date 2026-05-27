import { useState } from 'react';
import authService from '../../services/authService';
import axios from 'axios';

const Settings = () => {
  const user = authService.getCurrentUser();
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!passwords.current.trim()) errs.current = 'Current password is required';
    if (!passwords.newPass.trim()) errs.newPass = 'New password is required';
    else if (passwords.newPass.length < 6) errs.newPass = 'At least 6 characters';
    if (passwords.newPass !== passwords.confirm) errs.confirm = 'Passwords do not match';
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setPwLoading(true);
    setPwMsg({ type: '', text: '' });
    try {
      const token = localStorage.getItem('token');
      await axios.put('/api/auth/change-password', {
        currentPassword: passwords.current,
        newPassword: passwords.newPass
      }, { headers: { Authorization: `Bearer ${token}` } });
      setPwMsg({ type: 'success', text: 'Password changed successfully.' });
      setPasswords({ current: '', newPass: '', confirm: '' });
      setFieldErrors({});
    } catch (error) {
      setPwMsg({ type: 'error', text: error.response?.data?.message || 'Failed to change password.' });
    } finally {
      setPwLoading(false);
    }
  };

  const err = (f) => fieldErrors[f]
    ? <small style={{ color: 'red', display: 'block', marginTop: 3 }}>{fieldErrors[f]}</small>
    : null;

  const inputStyle = {
    width: '100%', padding: '10px 14px', border: '1.5px solid #d1d5db',
    borderRadius: 8, fontSize: 14, fontFamily: 'inherit', outline: 'none',
    background: '#fafbff'
  };

  const eyeBtn = (show, toggle) => (
    <button type="button" onClick={toggle} style={{
      position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
      background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#9ca3af'
    }}>{show ? '🙈' : '👁️'}</button>
  );

  return (
    <div className="container" style={{ maxWidth: 680 }}>
      <h2>Settings</h2>

      {/* Account info */}
      <div className="card">
        <h3 style={{ marginBottom: 16 }}>👤 Account Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[
            ['Full Name', user?.full_name],
            ['Username',  user?.username],
            ['Role',      user?.role],
            ['Email',     user?.email || '—'],
          ].map(([label, val]) => (
            <div key={label} style={{ background: '#f8f9ff', borderRadius: 8, padding: '10px 14px' }}>
              <div style={{ fontSize: 11, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
              <div style={{ fontWeight: 700, fontSize: 14, marginTop: 3, color: '#1e2a3a' }}>{val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Change password */}
      <div className="card">
        <h3 style={{ marginBottom: 16 }}>🔒 Change Password</h3>

        {pwMsg.text && (
          <div className={`alert alert-${pwMsg.type}`} style={{ marginBottom: 16 }}>
            {pwMsg.text}
          </div>
        )}

        <form onSubmit={handlePasswordChange} noValidate>
          <div className="form-group">
            <label>Current Password *</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showCurrent ? 'text' : 'password'}
                value={passwords.current}
                onChange={(e) => setPasswords(p => ({ ...p, current: e.target.value }))}
                placeholder="Enter current password"
                style={{ ...inputStyle, paddingRight: 44 }}
                autoComplete="current-password"
              />
              {eyeBtn(showCurrent, () => setShowCurrent(s => !s))}
            </div>
            {err('current')}
          </div>

          <div className="form-group">
            <label>New Password *</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showNew ? 'text' : 'password'}
                value={passwords.newPass}
                onChange={(e) => setPasswords(p => ({ ...p, newPass: e.target.value }))}
                placeholder="Min 6 characters"
                style={{ ...inputStyle, paddingRight: 44 }}
                autoComplete="new-password"
              />
              {eyeBtn(showNew, () => setShowNew(s => !s))}
            </div>
            {err('newPass')}
          </div>

          <div className="form-group">
            <label>Confirm New Password *</label>
            <input
              type="password"
              value={passwords.confirm}
              onChange={(e) => setPasswords(p => ({ ...p, confirm: e.target.value }))}
              placeholder="Re-enter new password"
              style={inputStyle}
              autoComplete="new-password"
            />
            {err('confirm')}
          </div>

          <button type="submit" className="btn btn-primary" disabled={pwLoading}>
            {pwLoading ? 'Changing...' : '🔒 Change Password'}
          </button>
        </form>
      </div>

      {/* System info */}
      <div className="card">
        <h3 style={{ marginBottom: 14 }}>ℹ️ System Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[
            ['System', 'Certificate Verification System'],
            ['Version', '1.0.0'],
            ['Role', user?.role],
            ['Session', 'Active'],
          ].map(([label, val]) => (
            <div key={label} style={{ background: '#f0f4ff', borderRadius: 8, padding: '10px 14px' }}>
              <div style={{ fontSize: 11, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
              <div style={{ fontWeight: 600, fontSize: 13, marginTop: 3, color: '#1e2a3a' }}>{val}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Settings;
