import { useState, useEffect, useRef } from 'react';
import studentService from '../../services/studentService';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const fileInputRef = useRef();

  useEffect(() => { loadProfile(); }, []);

  const loadProfile = async () => {
    try {
      const response = await studentService.getProfile();
      setProfile(response.data);
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please select an image file (JPG, PNG, etc.)' });
      return;
    }

    setUploading(true);
    setMessage({ type: '', text: '' });

    try {
      const formData = new FormData();
      formData.append('photo', file);
      const response = await studentService.uploadProfilePhoto(formData);
      if (response.success) {
        setMessage({ type: 'success', text: 'Profile photo updated successfully' });
        setProfile(prev => ({ ...prev, profile_photo: response.data.profile_photo }));
        // Reset input so same file can be selected again
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to upload photo' });
    } finally {
      setUploading(false);
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—';

  if (loading) return <div className="loading">Loading...</div>;
  if (!profile) return <div className="card">Profile not found.</div>;

  const photoUrl = profile.profile_photo
    ? `http://localhost:5000${profile.profile_photo}`
    : null;

  return (
    <div className="container" style={{ maxWidth: '700px' }}>
      <h2>My Profile</h2>

      {message.text && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      <div className="card">
        {/* Photo section */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '28px', paddingBottom: '24px', borderBottom: '1px solid #eee' }}>
          <div
            style={{
              width: 100, height: 100, borderRadius: '50%',
              background: photoUrl ? 'transparent' : '#1a237e',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid #e3e8f0', cursor: 'pointer'
            }}
            onClick={() => fileInputRef.current.click()}
            title="Click to change photo"
          >
            {photoUrl ? (
              <img src={photoUrl} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ fontSize: 36, color: '#fff', fontWeight: 700 }}>
                {profile.full_name?.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#1a237e' }}>{profile.full_name}</div>
            <div style={{ color: '#666', fontSize: 14, marginTop: 4 }}>{profile.email}</div>
            <div style={{ marginTop: 10 }}>
              <button
                className="btn btn-primary"
                style={{ fontSize: 13, padding: '6px 16px' }}
                onClick={() => fileInputRef.current.click()}
                disabled={uploading}
              >
                {uploading ? 'Uploading...' : '📷 Change Photo'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handlePhotoChange}
              />
            </div>
          </div>
        </div>

        {/* Personal info */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontWeight: 700, color: '#1a237e', marginBottom: 12, fontSize: 15 }}>Personal Information</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {[
              ['Full Name',    profile.full_name],
              ['Username',     profile.username],
              ['Email',        profile.email],
              ['Phone',        profile.phone || '—'],
              ['Gender',       profile.gender || '—'],
              ['Date of Birth', formatDate(profile.date_of_birth)],
              ['Address',      profile.address || '—'],
            ].map(([label, val]) => (
              <div key={label} style={{ background: '#f8f9ff', borderRadius: 6, padding: '10px 14px' }}>
                <div style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
                <div style={{ fontWeight: 600, marginTop: 3, color: '#222' }}>{val}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Academic info */}
        <div>
          <div style={{ fontWeight: 700, color: '#1a237e', marginBottom: 12, fontSize: 15 }}>Academic Information</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {[
              ['Student ID',      profile.student_id],
              ['Institution',     profile.institution_name],
              ['Program',         profile.program],
              ['Level',           profile.level],
              ['Enrollment Date', formatDate(profile.enrollment_date)],
              ['Status',          profile.status],
            ].map(([label, val]) => (
              <div key={label} style={{ background: '#f0f4ff', borderRadius: 6, padding: '10px 14px' }}>
                <div style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
                <div style={{ fontWeight: 600, marginTop: 3, color: '#222' }}>{val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
