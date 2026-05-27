import { useState, useEffect } from 'react';
import studentService from '../../services/studentService';
import CertificateCard from '../../components/CertificateCard';

const MyCertificate = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCertificates();
  }, []);

  const loadCertificates = async () => {
    try {
      const response = await studentService.getCertificates();
      setCertificates(response.data);
    } catch (error) {
      console.error('Failed to load certificates:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h2>My Certificates</h2>

      {certificates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎓</div>
          <p style={{ fontSize: 16 }}>No certificates issued yet.</p>
          <p style={{ fontSize: 13, marginTop: 8 }}>Certificates will appear here once the admin approves your academic submission and issues a certificate.</p>
        </div>
      ) : (
        <div style={{ marginTop: '20px' }}>
          {certificates.map((certificate) => (
            <CertificateCard key={certificate.id} certificate={certificate} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCertificate;
