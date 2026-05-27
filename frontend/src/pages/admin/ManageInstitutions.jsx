import { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import SearchableSelect from '../../components/SearchableSelect';

const PRESETS = {
  UNIVERSITY: [
    { name: 'Addis Ababa University', code: 'AAU' },
    { name: 'Bahir Dar University', code: 'BDU' },
    { name: 'University of Gondar', code: 'UOG' },
    { name: 'Jimma University', code: 'JU' },
    { name: 'Mekelle University', code: 'MU' },
    { name: 'Hawassa University', code: 'HU' },
    { name: 'Arba Minch University', code: 'AMU' },
    { name: 'Haramaya University', code: 'HRU' },
    { name: 'Dire Dawa University', code: 'DDU' },
    { name: 'Debre Berhan University', code: 'DBU' },
    { name: 'Debre Markos University', code: 'DMU' },
    { name: 'Debre Tabor University', code: 'DTU' },
    { name: 'Wello University', code: 'WU' },
    { name: 'Woldia University', code: 'WoU' },
    { name: 'Injibara University', code: 'IU' },
    { name: 'Wolkite University', code: 'WKU' },
    { name: 'Wolaita Sodo University', code: 'WSU' },
    { name: 'Dilla University', code: 'DU' },
    { name: 'Bule Hora University', code: 'BHU' },
    { name: 'Mizan-Tepi University', code: 'MTU' },
    { name: 'Gambella University', code: 'GU' },
    { name: 'Assosa University', code: 'AsU' },
    { name: 'Semera University', code: 'SU' },
    { name: 'Samara University', code: 'SmU' },
    { name: 'Jigjiga University', code: 'JJU' },
    { name: 'Madda Walabu University', code: 'MWU' },
    { name: 'Oda Bultum University', code: 'OBU' },
    { name: 'Ambo University', code: 'AU' },
    { name: 'Adama Science and Technology University', code: 'ASTU' },
    { name: 'Addis Ababa Science and Technology University', code: 'AASTU' },
    { name: 'Ethiopian Civil Service University', code: 'ECSU' },
    { name: 'Kotebe Metropolitan University', code: 'KMU' },
    { name: 'Aksum University', code: 'AkU' },
    { name: 'Adigrat University', code: 'AdU' },
    { name: 'Raya University', code: 'RU' },
    { name: 'Bonga University', code: 'BoU' },
    { name: 'Mettu University', code: 'MeU' },
    { name: 'Kebri Dehar University', code: 'KDU' },
    { name: 'Jinka University', code: 'JnU' },
    { name: 'Debre Sina University', code: 'DSU' },
    { name: 'Rift Valley University', code: 'RVU' },
    { name: 'Unity University', code: 'UU' },
  ],
  COLLEGE: [
    { name: 'St. Mary University College', code: 'SMU' },
    { name: 'Admas University College', code: 'AdmU' },
    { name: 'Addis Ababa Medical College', code: 'AAMC' },
    { name: 'Alpha University College', code: 'AlpU' },
    { name: 'Beza International College', code: 'BIC' },
    { name: 'Cavendish University Ethiopia', code: 'CUE' },
    { name: 'Ethiopian Graduate School of Theology', code: 'EGST' },
    { name: 'Horizon University College', code: 'HUC' },
    { name: 'Mekane Yesus Seminary', code: 'MYS' },
    { name: 'Meserete Kristos College', code: 'MKC' },
    { name: 'New Generation University College', code: 'NGUC' },
    { name: 'Selam College', code: 'SC' },
  ],
  TECHNICAL: [
    { name: 'Addis Ababa TVET College', code: 'AATVET' },
    { name: 'Bahir Dar Polytechnic Institute', code: 'BDPI' },
    { name: 'Gondar TVET College', code: 'GTVET' },
    { name: 'Hawassa TVET College', code: 'HTVET' },
    { name: 'Mekelle Industrial College', code: 'MIC' },
    { name: 'Jimma TVET College', code: 'JTVET' },
    { name: 'Dire Dawa Technical College', code: 'DDTC' },
    { name: 'Adama Technical College', code: 'ATC' },
    { name: 'Dessie TVET College', code: 'DesTVET' },
    { name: 'Nekemte TVET College', code: 'NTVET' },
  ],
  SECONDARY: [
    { name: 'Addis Ababa Preparatory School', code: 'AAPS' },
    { name: 'Entoto Secondary School', code: 'ESS' },
    { name: 'Lideta Secondary School', code: 'LSS' },
    { name: 'Bole Secondary School', code: 'BSS' },
    { name: 'Gondar Secondary School', code: 'GSS' },
    { name: 'Bahir Dar Secondary School', code: 'BDSS' },
    { name: 'Hawassa Secondary School', code: 'HSS' },
    { name: 'Jimma Secondary School', code: 'JSS' },
    { name: 'Mekelle Secondary School', code: 'MSS' },
    { name: 'Dire Dawa Secondary School', code: 'DDSS' },
  ],
};

const TYPE_LABELS = {
  UNIVERSITY: 'University',
  COLLEGE:    'College',
  TECHNICAL:  'Technical / TVET',
  SECONDARY:  'Secondary School',
};

const EMPTY_FORM = {
  name: '', code: '', type: 'UNIVERSITY',
  address: '', contact_email: '', contact_phone: ''
};

const ManageInstitutions = () => {
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  useEffect(() => { loadInstitutions(); }, []);

  const loadInstitutions = async () => {
    try {
      const response = await adminService.getInstitutions();
      setInstitutions(response.data);
    } catch (error) {
      console.error('Failed to load institutions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTypeChange = (type) => {
    setFormData({ ...EMPTY_FORM, type });
    setErrors({});
  };

  const handlePresetSelect = (e) => {
    const selected = PRESETS[formData.type]?.find(p => p.name === e.target.value);
    if (selected) {
      setFormData(f => ({ ...f, name: selected.name, code: selected.code }));
    } else {
      setFormData(f => ({ ...f, name: '', code: '' }));
    }
  };

  const validate = () => {
    const e = {};
    if (!formData.name.trim()) e.name = 'Name is required';
    if (!formData.code.trim()) e.code = 'Code is required';
    if (formData.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contact_email))
      e.contact_email = 'Enter a valid email address';
    if (formData.contact_phone && !/^[+\d\s\-()]{7,15}$/.test(formData.contact_phone))
      e.contact_phone = 'Enter a valid phone number (digits only)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await adminService.createInstitution(formData);
      alert('Institution created successfully');
      setShowForm(false);
      setFormData(EMPTY_FORM);
      setErrors({});
      loadInstitutions();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create institution');
    }
  };

  const handleDelete = async (inst) => {
    if (!window.confirm(`Delete "${inst.name}"? This cannot be undone.`)) return;
    try {
      await adminService.deleteInstitution(inst.id);
      loadInstitutions();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete institution');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  const presetList = PRESETS[formData.type] || [];

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Manage Institutions</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          {showForm ? 'Cancel' : 'Add Institution'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginTop: '20px' }}>
          <h3>Create New Institution</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>

              {/* Step 1 — Type */}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Step 1 — Institution Type *</label>
                <select value={formData.type} onChange={(e) => handleTypeChange(e.target.value)} required>
                  {Object.entries(TYPE_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>
              </div>

              {/* Step 2 — Searchable preset */}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Step 2 — Search & Select from List (auto-fills Name & Code)</label>
                <SearchableSelect
                  options={presetList.map(p => ({ value: p.name, label: `${p.name} (${p.code})` }))}
                  value={formData.name}
                  onChange={(val) => {
                    const found = presetList.find(p => p.name === val);
                    if (found) setFormData(f => ({ ...f, name: found.name, code: found.code }));
                    else setFormData(f => ({ ...f, name: val || '', code: val ? f.code : '' }));
                  }}
                  placeholder="Type to search (e.g. A → Addis Ababa, Arba Minch...)"
                />
                <small style={{ color: '#888', fontSize: 12, marginTop: 4, display: 'block' }}>
                  Can't find it? Fill the name and code manually below.
                </small>
              </div>

              <div className="form-group">
                <label>Institution Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(f => ({ ...f, name: e.target.value }))}
                  placeholder="Full institution name"
                  required
                />
                {errors.name && <small style={{ color: 'red' }}>{errors.name}</small>}
              </div>

              <div className="form-group">
                <label>Code * <small style={{ color: '#888', fontWeight: 400 }}>(abbreviation e.g. AAU)</small></label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                  placeholder="e.g. AAU"
                  required
                />
                {errors.code && <small style={{ color: 'red' }}>{errors.code}</small>}
              </div>

              <div className="form-group">
                <label>Contact Email</label>
                <input
                  type="email"
                  value={formData.contact_email}
                  onChange={(e) => setFormData(f => ({ ...f, contact_email: e.target.value }))}
                  placeholder="contact@institution.edu.et"
                />
                {errors.contact_email && <small style={{ color: 'red' }}>{errors.contact_email}</small>}
              </div>

              <div className="form-group">
                <label>Contact Phone <small style={{ color: '#888', fontWeight: 400 }}>(numbers only)</small></label>
                <input
                  type="tel"
                  value={formData.contact_phone}
                  onChange={(e) => setFormData(f => ({ ...f, contact_phone: e.target.value.replace(/[^\d+\s\-()]/g, '') }))}
                  placeholder="+251911234567"
                />
                {errors.contact_phone && <small style={{ color: 'red' }}>{errors.contact_phone}</small>}
              </div>
            </div>

            <div className="form-group">
              <label>Address</label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData(f => ({ ...f, address: e.target.value }))}
                rows="2" placeholder="City, Region"
              />
            </div>

            <button type="submit" className="btn btn-primary">Create Institution</button>
          </form>
        </div>
      )}

      {/* Search + filter bar — always visible */}
      <div style={{ display: 'flex', gap: 10, marginTop: 20, marginBottom: 14 }}>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by name or code..."
          style={{
            flex: 1, padding: '10px 14px', borderRadius: 8,
            border: '1.5px solid #d1d5db', fontSize: 14, outline: 'none',
            fontFamily: 'inherit'
          }}
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          style={{
            padding: '10px 14px', borderRadius: 8,
            border: '1.5px solid #d1d5db', fontSize: 14, outline: 'none',
            fontFamily: 'inherit', cursor: 'pointer', background: '#fff'
          }}
        >
          <option value="ALL">All Types</option>
          {Object.entries(TYPE_LABELS).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
        {(searchTerm || filterType !== 'ALL') && (
          <button
            onClick={() => { setSearchTerm(''); setFilterType('ALL'); }}
            style={{
              padding: '10px 14px', borderRadius: 8, border: '1.5px solid #d1d5db',
              background: '#fff', cursor: 'pointer', fontSize: 13, color: '#6b7280'
            }}
          >
            ✕ Clear
          </button>
        )}
      </div>

      {/* Result count */}
      {(searchTerm || filterType !== 'ALL') && (
        <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 10 }}>
          Showing {institutions.filter(inst =>
            (filterType === 'ALL' || inst.type === filterType) &&
            (!searchTerm ||
              inst.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              inst.code.toLowerCase().includes(searchTerm.toLowerCase()))
          ).length} result(s)
        </p>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Name</th><th>Code</th><th>Type</th>
            <th>Contact Email</th><th>Contact Phone</th><th>Status</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {institutions.length === 0 ? (
            <tr><td colSpan="7" style={{ textAlign: 'center', color: '#888', padding: 30 }}>No institutions yet</td></tr>
          ) : institutions
              .filter(inst =>
                (filterType === 'ALL' || inst.type === filterType) &&
                (!searchTerm ||
                  inst.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  inst.code.toLowerCase().includes(searchTerm.toLowerCase()))
              )
              .map((inst) => (
            <tr key={inst.id}>
              <td style={{ fontWeight: 600 }}>{inst.name}</td>
              <td><code style={{ background: '#f0f4ff', padding: '2px 6px', borderRadius: 4, fontSize: 12 }}>{inst.code}</code></td>
              <td><span className="badge badge-info">{TYPE_LABELS[inst.type] || inst.type}</span></td>
              <td>{inst.contact_email || '—'}</td>
              <td>{inst.contact_phone || '—'}</td>
              <td>
                <span className={`badge badge-${inst.status === 'ACTIVE' ? 'success' : 'danger'}`}>
                  {inst.status}
                </span>
              </td>
              <td>
                <button
                  onClick={() => handleDelete(inst)}
                  className="btn btn-danger"
                  style={{ padding: '4px 12px', fontSize: 12 }}
                  title={`Delete ${inst.name}`}
                >
                  🗑 Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ManageInstitutions;
