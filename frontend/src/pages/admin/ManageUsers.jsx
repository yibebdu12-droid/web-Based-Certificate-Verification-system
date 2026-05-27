import { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import SearchableSelect from '../../components/SearchableSelect';

const EMPTY_FORM = {
  username: '', email: '', password: '',
  role: 'SCHOOL', institution_id: '', full_name: '', phone: ''
};

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [instSearch, setInstSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [usersRes, institutionsRes] = await Promise.all([
        adminService.getUsers(),
        adminService.getInstitutions()
      ]);
      setUsers(usersRes.data);
      setInstitutions(institutionsRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const e = {};
    if (!formData.username.trim()) e.username = 'Username is required';
    else if (formData.username.length < 3) e.username = 'Username must be at least 3 characters';

    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = 'Enter a valid email (e.g. user@example.com)';

    if (!formData.password.trim()) e.password = 'Password is required';
    else if (formData.password.length < 6) e.password = 'Password must be at least 6 characters';

    if (!formData.full_name.trim()) e.full_name = 'Full name is required';

    if (formData.phone && !/^[+\d\s\-()]{7,15}$/.test(formData.phone))
      e.phone = 'Phone must contain numbers only';

    if (formData.role === 'SCHOOL' && !formData.institution_id)
      e.institution_id = 'Please select an institution for this school user';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await adminService.createUser(formData);
      alert('User created successfully');
      setShowForm(false);
      setFormData(EMPTY_FORM);
      setErrors({});
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create user');
    }
  };

  const handleStatusChange = async (userId, status) => {
    try {
      await adminService.updateUserStatus(userId, status);
      loadData();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const set = (field, value) => {
    setFormData(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Manage Users</h2>
        <button onClick={() => { setShowForm(!showForm); setFormData(EMPTY_FORM); setErrors({}); }} className="btn btn-primary">
          {showForm ? 'Cancel' : 'Add User'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginTop: '20px' }}>
          <h3>Create New User</h3>
          <form onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>

              <div className="form-group">
                <label>Username *</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => set('username', e.target.value)}
                  placeholder="Enter username"
                  autoComplete="off"
                />
                {errors.username && <small style={{ color: 'red' }}>{errors.username}</small>}
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => set('email', e.target.value)}
                  placeholder="user@example.com"
                  autoComplete="off"
                />
                {errors.email && <small style={{ color: 'red' }}>{errors.email}</small>}
              </div>

              <div className="form-group">
                <label>Password *</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => set('password', e.target.value)}
                  placeholder="Min 6 characters"
                  autoComplete="new-password"
                />
                {errors.password && <small style={{ color: 'red' }}>{errors.password}</small>}
              </div>

              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => set('full_name', e.target.value)}
                  placeholder="Full name"
                />
                {errors.full_name && <small style={{ color: 'red' }}>{errors.full_name}</small>}
              </div>

              <div className="form-group">
                <label>Role *</label>
                <select value={formData.role} onChange={(e) => set('role', e.target.value)} required>
                  <option value="SCHOOL">Institution / School</option>
                  <option value="VERIFIER">Verifier</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>

              {formData.role === 'SCHOOL' && (
                <div className="form-group">
                  <label>Institution *</label>
                  <SearchableSelect
                    options={institutions.map(i => ({ value: String(i.id), label: `${i.name} (${i.code})` }))}
                    value={String(formData.institution_id)}
                    onChange={(val) => set('institution_id', val)}
                    placeholder="Type to search institution..."
                    required
                  />
                  {errors.institution_id && <small style={{ color: 'red' }}>{errors.institution_id}</small>}
                </div>
              )}

              <div className="form-group">
                <label>Phone <small style={{ color: '#888', fontWeight: 400 }}>(numbers only)</small></label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => set('phone', e.target.value.replace(/[^\d+\s\-()]/g, ''))}
                  placeholder="+251911234567"
                />
                {errors.phone && <small style={{ color: 'red' }}>{errors.phone}</small>}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
              Create User
            </button>
          </form>
        </div>
      )}

      {/* Search bar for users table — always visible */}
      <div style={{ display: 'flex', gap: 10, marginTop: 20, marginBottom: 14 }}>
        <input
          type="text"
          value={userSearch}
          onChange={(e) => setUserSearch(e.target.value)}
          placeholder="Search by username, name, or email..."
          style={{
            flex: 1, padding: '10px 14px', borderRadius: 8,
            border: '1.5px solid #d1d5db', fontSize: 14, outline: 'none', fontFamily: 'inherit'
          }}
        />
        <select
          value={userRoleFilter}
          onChange={(e) => setUserRoleFilter(e.target.value)}
          style={{
            padding: '10px 14px', borderRadius: 8,
            border: '1.5px solid #d1d5db', fontSize: 14, outline: 'none',
            fontFamily: 'inherit', cursor: 'pointer', background: '#fff'
          }}
        >
          <option value="ALL">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="SCHOOL">School</option>
          <option value="STUDENT">Student</option>
          <option value="VERIFIER">Verifier</option>
        </select>
        {(userSearch || userRoleFilter !== 'ALL') && (
          <button
            onClick={() => { setUserSearch(''); setUserRoleFilter('ALL'); }}
            style={{
              padding: '10px 14px', borderRadius: 8, border: '1.5px solid #d1d5db',
              background: '#fff', cursor: 'pointer', fontSize: 13, color: '#6b7280'
            }}
          >
            ✕ Clear
          </button>
        )}
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Username</th><th>Full Name</th><th>Email</th>
            <th>Role</th><th>Institution</th><th>Status</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr><td colSpan="7" style={{ textAlign: 'center', color: '#888', padding: 30 }}>No users yet</td></tr>
          ) : users
              .filter(user =>
                (userRoleFilter === 'ALL' || user.role === userRoleFilter) &&
                (!userSearch ||
                  user.username?.toLowerCase().includes(userSearch.toLowerCase()) ||
                  user.full_name?.toLowerCase().includes(userSearch.toLowerCase()) ||
                  user.email?.toLowerCase().includes(userSearch.toLowerCase()))
              )
              .map((user) => (
            <tr key={user.id}>
              <td style={{ fontWeight: 600 }}>{user.username}</td>
              <td>{user.full_name}</td>
              <td>{user.email}</td>
              <td><span className="badge badge-info">{user.role}</span></td>
              <td>{user.institution_name || '—'}</td>
              <td>
                <span className={`badge badge-${user.status === 'ACTIVE' ? 'success' : 'danger'}`}>
                  {user.status}
                </span>
              </td>
              <td>
                {user.status === 'ACTIVE' ? (
                  <button onClick={() => handleStatusChange(user.id, 'SUSPENDED')}
                    className="btn btn-danger" style={{ padding: '5px 10px', fontSize: '12px' }}>
                    Suspend
                  </button>
                ) : (
                  <button onClick={() => handleStatusChange(user.id, 'ACTIVE')}
                    className="btn btn-success" style={{ padding: '5px 10px', fontSize: '12px' }}>
                    Activate
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ManageUsers;
