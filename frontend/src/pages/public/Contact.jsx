import { useState } from 'react';
import axios from 'axios';
import { useLanguage } from '../../context/LanguageContext';

const Contact = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post('/api/contact', formData);
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSubmitted(false), 5000);
    } catch (err) {
      setError(t('messageError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1 style={{ marginBottom: '20px', color: '#2c3e50' }}>{t('contactUs')}</h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
          {/* Contact Information */}
          <div>
            <h2 style={{ marginBottom: '20px' }}>{t('getInTouch')}</h2>
            <p style={{ marginBottom: '20px', lineHeight: '1.6' }}>{t('contactDesc')}</p>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ marginBottom: '10px', color: '#2c3e50' }}>📍 {t('address')}</h3>
              <p>Ministry of Education<br />Bahirdar<br />Addis Abeba, Ethiopia<br />Postal Code: 12345</p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ marginBottom: '10px', color: '#2c3e50' }}>📞 {t('phone')}</h3>
              <p>Main Office: +251929213925<br />Support: +251925900239<br />Fax: +251934567880</p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ marginBottom: '10px', color: '#2c3e50' }}>📧 {t('email')}</h3>
              <p>General Inquiries: info@moe.gov<br />Technical Support: support@moe.gov<br />Verification Issues: verify@moe.gov</p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ marginBottom: '10px', color: '#2c3e50' }}>🕐 {t('officeHours')}</h3>
              <p>Monday - Friday: 8:00 AM - 5:00 PM<br />Saturday: 9:00 AM - 1:00 PM<br />Sunday: Closed</p>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <h2 style={{ marginBottom: '20px' }}>{t('sendMessage')}</h2>

            {submitted && (
              <div className="alert alert-success" style={{ marginBottom: '20px' }}>
                {t('messageSent')}
              </div>
            )}
            {error && (
              <div className="alert alert-error" style={{ marginBottom: '20px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>{t('name')} *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>{t('email')} *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>{t('subject')} *</label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>{t('message')} *</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  rows="6"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                {loading ? t('sending') : t('sendBtn')}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="card" style={{ marginTop: '30px' }}>
        <h2 style={{ marginBottom: '20px' }}>{t('faq')}</h2>
        <div style={{ display: 'grid', gap: '20px' }}>
          {[
            { q: t('faq1q'), a: t('faq1a') },
            { q: t('faq2q'), a: t('faq2a') },
            { q: t('faq3q'), a: t('faq3a') },
            { q: t('faq4q'), a: t('faq4a') },
          ].map((item, i) => (
            <div key={i}>
              <h3 style={{ color: '#2c3e50', marginBottom: '10px' }}>{item.q}</h3>
              <p>{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Contact;
