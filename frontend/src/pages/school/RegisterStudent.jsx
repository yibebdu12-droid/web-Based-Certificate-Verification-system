import { useState, useEffect } from 'react';
import schoolService from '../../services/schoolService';
import { PROGRAMS_BY_TYPE } from '../../data/institutionPrograms';

const getToday = () => new Date().toISOString().split('T')[0];

const MIN_AGE = { UNIVERSITY: 18, COLLEGE: 18, TECHNICAL: 18, SECONDARY: 12 };

const LEVELS_BY_TYPE = {
  UNIVERSITY: [
    { value: 'Degree', label: 'Degree (BSc / BA) — Undergraduate' },
    { value: 'Masters', label: 'Masters (MSc / MA) — Postgraduate' },
    { value: 'PhD', label: 'PhD — Doctoral' },
  ],
  COLLEGE: [
    { value: 'Certificate', label: 'Certificate' },
    { value: 'Diploma', label: 'Diploma' },
    { value: 'Advanced Diploma', label: 'Advanced Diploma' },
    { value: 'Degree', label: 'Degree (BSc / BA)' },
  ],
  TECHNICAL: [
    { value: 'TVET Level 1', label: 'TVET Level 1' },
    { value: 'TVET Level 2', label: 'TVET Level 2' },
    { value: 'TVET Level 3', label: 'TVET Level 3' },
    { value: 'TVET Level 4', label: 'TVET Level 4' },
    { value: 'TVET Level 5', label: 'TVET Level 5' },
  ],
  SECONDARY: [
    { value: 'Grade 9', label: 'Grade 9' },
    { value: 'Grade 10', label: 'Grade 10' },
    { value: 'Grade 11', label: 'Grade 11' },
    { value: 'Grade 12', label: 'Grade 12' },
  ],
};

const getMaxDOB = (minAge) => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - minAge);
  return d.toISOString().split('T')[0];
};

const EMPTY_FORM = {
  username: '', email: '', password: '', full_name: '', phone: '',
  student_id: '', date_of_birth: '', gender: 'MALE',
  address: '', enrollment_date: getToday(), program: '', level: '',
  photo: null
};

const RegisterStudent = () => {
  const [institution, setInstitution] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [programSuggestions, setProgramSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    schoolService.getInstitutionInfo()
      .then(res => {
        setInstitution(res.data);
        const levels = LEVELS_BY_TYPE[res.data.type] || [];
        setFormData(f => ({ ...f, level: levels[0]?.value || '' }));
      })
      .catch(console.error);
  }, []);

  const instType = institution?.type || 'UNIVERSITY';
  const minAge = MIN_AGE[instType] || 18;
  const levelOptions = LEVELS_BY_TYPE[instType] || [];

  const set = (name, value) => {
    setFormData(f => ({ ...f, [name]: value }));
    setFieldErrors(e => ({ ...e, [name]: '' }));

    // Program autocomplete — use type-specific programs
    if (name === 'program' && value.length >= 1) {
      const programList = PROGRAMS_BY_TYPE[instType] || [];
      const matches = programList.filter(p =>
        p.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 6);
      setProgramSuggestions(matches);
    } else if (name === 'program') {
      setProgramSuggestions([]);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFormData(f => ({ ...f, photo: file }));
    setPhotoPreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const e = {};
    if (!formData.username.trim()) e.username = 'Username is required';
    else if (formData.username.length < 3) e.username = 'At least 3 characters';

    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      e.email = 'Valid email required (e.g. student@example.com)';

    if (!formData.password.trim()) e.password = 'Password is required';
    else if (formData.password.length < 6) e.password = 'At least 6 characters';

    if (formData.phone && !/^\+?\d{10,13}$/.test(formData.phone.replace(/[\s\-()]/g, '')))
      e.phone = 'Phone must be 10-13 digits (e.g. +251911234567)';

    if (!formData.full_name.trim()) e.full_name = 'Full name is required';
    else if (!/^[a-zA-Z\s]+$/.test(formData.full_name))
      e.full_name = 'Full name must contain letters only';

    if (!formData.student_id.trim()) e.student_id = 'Student ID is required';

    if (!formData.date_of_birth) {
      e.date_of_birth = 'Date of birth is required';
    } else {
      const maxDOB = getMaxDOB(minAge);
      if (formData.date_of_birth > maxDOB)
        e.date_of_birth = `Must be at least ${minAge} years old`;
    }

    if (formData.address && !/^[a-zA-Z0-9\s,.-]+$/.test(formData.address))
      e.address = 'Address contains invalid characters';

    if (!formData.program.trim()) e.program = 'Program is required';
    else if (!/^[a-zA-Z\s]+$/.test(formData.program))
      e.program = 'Program must contain letters only';

    if (!formData.level) e.level = 'Level is required';

    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const response = await schoolService.registerStudent(formData);
      if (response.success) {
        setMessage({ type: 'success', text: 'Student registered successfully' });
        const levels = LEVELS_BY_TYPE[instType] || [];
        setFormData({ ...EMPTY_FORM, enrollment_date: getToday(), level: levels[0]?.value || '' });
        setFieldErrors({});
        setProgramSuggestions([]);
        setPhotoPreview(null);
      }
    } catch (error) {
      if (error.response?.data?.errors) {
        const mapped = {};
        error.response.data.errors.forEach(err => { mapped[err.path] = err.msg; });
        setFieldErrors(mapped);
        setMessage({ type: 'error', text: 'Please fix the errors below' });
      } else {
        setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to register student.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const err = (field) => fieldErrors[field]
    ? <small style={{ color: 'red', display: 'block', marginTop: 3 }}>{fieldErrors[field]}</small>
    : null;

  return (
    <div className="container">
      <h2>Register Student</h2>
      {institution && (
        <p style={{ color: '#1a237e', fontWeight: 600, marginBottom: 12 }}>
          🏫 {institution.name} — {institution.type}
        </p>
      )}

      {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <div className="card">
        <form onSubmit={handleSubmit} noValidate>

          <h3>Account Information</h3>

          {/* Photo Upload */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 20, padding: '16px', background: '#f0f4ff', borderRadius: 10, border: '1.5px dashed #90caf9' }}>
            <div style={{ flexShrink: 0 }}>
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" style={{ width: 90, height: 90, borderRadius: '50%', objectFit: 'cover', border: '3px solid #1565c0', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }} />
              ) : (
                <div style={{ width: 90, height: 90, borderRadius: '50%', background: '#e3f2fd', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, border: '3px dashed #90caf9' }}>👤</div>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontWeight: 700, fontSize: 13, color: '#1a237e', display: 'block', marginBottom: 6 }}>
                Student Profile Photo <small style={{ color: '#888', fontWeight: 400 }}>(JPEG/PNG, optional)</small>
              </label>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png"
                onChange={handlePhotoChange}
                style={{ fontSize: 13 }}
              />
              {photoPreview && (
                <button type="button" onClick={() => { setPhotoPreview(null); setFormData(f => ({ ...f, photo: null })); }}
                  style={{ marginTop: 6, fontSize: 12, color: '#c62828', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  ✕ Remove photo
                </button>
              )}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label>Username *</label>
              <input type="text" value={formData.username} placeholder="Enter username"
                autoComplete="off" onChange={(e) => set('username', e.target.value)} />
              {err('username')}
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" value={formData.email} placeholder="student@example.com"
                autoComplete="off" onChange={(e) => set('email', e.target.value)} />
              {err('email')}
            </div>
            <div className="form-group">
              <label>Password *</label>
              <input type="password" value={formData.password} placeholder="Min 6 characters"
                autoComplete="new-password" onChange={(e) => set('password', e.target.value)} />
              {err('password')}
            </div>
            <div className="form-group">
              <label>Phone <small style={{ color: '#888', fontWeight: 400 }}>(10-13 digits)</small></label>
              <input type="tel" value={formData.phone} placeholder="+251911234567" maxLength="15"
                onChange={(e) => set('phone', e.target.value.replace(/[^\d+\s\-()]/g, ''))} />
              {err('phone')}
            </div>
          </div>

          <h3 style={{ marginTop: '20px' }}>Personal Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label>Full Name * <small style={{ color: '#888', fontWeight: 400 }}>(letters only)</small></label>
              <input type="text" value={formData.full_name} placeholder="Full name"
                onChange={(e) => set('full_name', e.target.value.replace(/[^a-zA-Z\s]/g, ''))} />
              {err('full_name')}
            </div>
            <div className="form-group">
              <label>Student ID *</label>
              <input type="text" value={formData.student_id} placeholder="Unique ID"
                onChange={(e) => set('student_id', e.target.value)} />
              {err('student_id')}
            </div>
            <div className="form-group">
              <label>Date of Birth * <small style={{ color: '#888', fontWeight: 400 }}>(min {minAge} years)</small></label>
              <input type="date" value={formData.date_of_birth}
                max={getMaxDOB(minAge)}
                onChange={(e) => set('date_of_birth', e.target.value)} />
              {err('date_of_birth')}
            </div>
            <div className="form-group">
              <label>Gender *</label>
              <select value={formData.gender} onChange={(e) => set('gender', e.target.value)}>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Address <small style={{ color: '#888', fontWeight: 400 }}>(letters and numbers)</small></label>
            <textarea value={formData.address} rows="2"
              onChange={(e) => set('address', e.target.value.replace(/[^a-zA-Z0-9\s,.-]/g, ''))} />
            {err('address')}
          </div>

          <h3 style={{ marginTop: '20px' }}>Academic Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label>Enrollment Date *</label>
              <input type="date" value={formData.enrollment_date}
                onChange={(e) => set('enrollment_date', e.target.value)} />
            </div>
            <div className="form-group" style={{ position: 'relative' }}>
              <label>Program * <small style={{ color: '#888', fontWeight: 400 }}>(type to search from {instType.toLowerCase()} programs)</small></label>
              <input type="text" value={formData.program}
                placeholder={instType === 'TECHNICAL' ? 'e.g. Welding, Garment, Electrical...' : instType === 'SECONDARY' ? 'e.g. Natural Science Stream...' : 'e.g. Computer Science, Nursing...'}
                onChange={(e) => set('program', e.target.value.replace(/[^a-zA-Z\s()\/]/g, ''))} />
              {err('program')}
              {programSuggestions.length > 0 && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10,
                  background: '#fff', border: '1px solid #ddd', borderRadius: 5,
                  boxShadow: '0 4px 8px rgba(0,0,0,0.1)', maxHeight: 200, overflowY: 'auto'
                }}>
                  {programSuggestions.map(p => (
                    <div key={p} style={{
                      padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #f0f0f0'
                    }}
                    onClick={() => { set('program', p); setProgramSuggestions([]); }}
                    onMouseEnter={(e) => e.target.style.background = '#f0f4ff'}
                    onMouseLeave={(e) => e.target.style.background = '#fff'}
                    >
                      {p}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Level *</label>
              <select value={formData.level} onChange={(e) => set('level', e.target.value)}>
                <option value="">-- Select Level --</option>
                {levelOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              {err('level')}
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '10px' }}>
            {loading ? 'Registering...' : 'Register Student'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegisterStudent;
