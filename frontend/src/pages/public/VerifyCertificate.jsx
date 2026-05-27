import { useState } from 'react';
import { useParams } from 'react-router-dom';
import certificateService from '../../services/certificateService';
import QRScanner from '../../components/QRScanner';
import CertificateCard from '../../components/CertificateCard';

const VerifyCertificate = () => {
  const { certificateId: urlCertificateId } = useParams();
  const [certificateId, setCertificateId] = useState(urlCertificateId || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const handleVerify = async (id = certificateId) => {
    if (!id.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await certificateService.verifyCertificate(id.trim(), 'CERTIFICATE_ID');
      setResult(response);
    } catch (error) {
      setResult({
        success: false,
        result: 'ERROR',
        message: error.response?.data?.message || 'Verification failed'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleQRScan = (scannedId) => {
    setCertificateId(scannedId);
    setShowScanner(false);
    handleVerify(scannedId);
  };

  // Map result code to a user-friendly message
  const getErrorMessage = () => {
    if (!result) return '';
    switch (result.result) {
      case 'NOT_FOUND':
        return `No certificate found with ID "${certificateId.trim()}". Please check the ID and try again.`;
      case 'REVOKED':
        return 'This certificate has been revoked and is no longer valid.';
      case 'EXPIRED':
        return 'This certificate has expired.';
      default:
        return result.message || 'Verification failed. Please try again.';
    }
  };

  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>Verify Certificate</h2>
        <p style={{ color: '#666', marginBottom: '20px' }}>
          Enter the certificate ID or scan the QR code to verify authenticity
        </p>

        <div className="form-group">
          <label>Certificate ID</label>
          <input
            type="text"
            value={certificateId}
            onChange={(e) => setCertificateId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
            placeholder="Enter certificate ID (e.g. CERT-1234567890-5)"
          />
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button
            onClick={() => handleVerify()}
            className="btn btn-primary"
            disabled={loading || !certificateId.trim()}
          >
            {loading ? 'Verifying...' : 'Verify Certificate'}
          </button>

          <button
            onClick={() => setShowScanner(!showScanner)}
            className="btn btn-success"
          >
            {showScanner ? 'Hide Scanner' : 'Scan QR Code'}
          </button>
        </div>

        {showScanner && (
          <QRScanner
            onScan={handleQRScan}
            onError={(error) => alert(error)}
          />
        )}
      </div>

      {result && (
        <div className="card" style={{ marginTop: '20px' }}>
          {result.success ? (
            <>
              <div className="alert alert-success">
                ✓ Certificate Verified Successfully
              </div>
              <CertificateCard certificate={result.data} />
            </>
          ) : (
            <div className="alert alert-error">
              ✗ {getErrorMessage()}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VerifyCertificate;
