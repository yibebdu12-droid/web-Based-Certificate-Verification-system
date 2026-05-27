import './CertificateCard.css';

// Use the backend base URL from the axios default or fallback
const API_BASE = 'http://localhost:5000';

const CertificateCard = ({ certificate }) => {
  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const badges = { ACTIVE: 'badge-success', REVOKED: 'badge-danger', EXPIRED: 'badge-warning' };
    return badges[status] || 'badge-info';
  };

  const photoUrl = certificate.student_photo
    ? `${API_BASE}${certificate.student_photo}`
    : null;

  const qrUrl = certificate.qr_code_path
    ? `${API_BASE}${certificate.qr_code_path}`
    : null;

  const handleDownload = () => {
    const photoHtml = photoUrl
      ? `<img src="${photoUrl}" style="width:110px;height:110px;border-radius:50%;object-fit:cover;border:4px solid #1a237e;display:block;margin:0 auto 16px;" />`
      : `<div style="font-size:72px;text-align:center;margin-bottom:16px;">👤</div>`;

    const qrHtml = qrUrl
      ? `<div style="text-align:center;margin-top:30px;"><img src="${qrUrl}" style="width:120px;height:120px;" /><div style="font-size:11px;color:#888;margin-top:4px;">Scan to verify</div></div>`
      : '';

    const content = `
      <html>
        <head>
          <title>Certificate — ${certificate.certificate_id}</title>
          <style>
            body { font-family: Georgia, serif; padding: 60px; color: #222; background: #fff; }
            .border { border: 8px double #1a237e; padding: 40px; max-width: 700px; margin: 0 auto; }
            .logo { text-align: center; font-size: 48px; margin-bottom: 10px; }
            h1 { text-align: center; color: #1a237e; font-size: 26px; margin: 0 0 4px; }
            .subtitle { text-align: center; color: #555; font-size: 13px; margin-bottom: 24px; }
            .cert-title { text-align: center; font-size: 20px; font-weight: bold; margin: 16px 0 6px; color: #1a237e; }
            .student-name { text-align: center; font-size: 30px; font-weight: bold; margin: 8px 0 16px; color: #000; border-bottom: 2px solid #1a237e; padding-bottom: 10px; }
            table { width: 100%; margin-top: 20px; border-collapse: collapse; }
            td { padding: 7px 12px; font-size: 14px; border-bottom: 1px solid #f0f0f0; }
            td:first-child { color: #555; width: 160px; }
            td:last-child { font-weight: 600; }
            .footer { text-align: center; margin-top: 30px; font-size: 11px; color: #aaa; }
            .cert-id { text-align: center; margin-top: 16px; font-size: 12px; color: #888; letter-spacing: 1px; }
          </style>
        </head>
        <body>
          <div class="border">
            <div class="logo">🎓</div>
            <h1>Certificate Verification System</h1>
            <div class="subtitle">Ministry of Education — Official Academic Certificate</div>
            ${photoHtml}
            <div class="cert-title">This is to certify that</div>
            <div class="student-name">${certificate.student_name || 'Student'}</div>
            <table>
              <tr><td>Certificate Type</td><td>${certificate.certificate_type}</td></tr>
              <tr><td>Institution</td><td>${certificate.institution_name || '—'}</td></tr>
              <tr><td>Program</td><td>${certificate.program}</td></tr>
              <tr><td>Level</td><td>${certificate.level}</td></tr>
              ${certificate.gpa ? `<tr><td>GPA</td><td>${certificate.gpa}</td></tr>` : ''}
              ${certificate.grade ? `<tr><td>Grade</td><td>${certificate.grade}</td></tr>` : ''}
              <tr><td>Issue Date</td><td>${formatDate(certificate.issue_date)}</td></tr>
              <tr><td>Status</td><td>${certificate.status}</td></tr>
            </table>
            <div class="cert-id">Certificate ID: ${certificate.certificate_id}</div>
            ${qrHtml}
            <div class="footer">Verify this certificate at: http://localhost:5174/verify</div>
          </div>
        </body>
      </html>
    `;
    const win = window.open('', '_blank');
    win.document.write(content);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 800);
  };

  return (
    <div className="certificate-card">
      {/* Header */}
      <div className="certificate-header">
        <h3>{certificate.certificate_type}</h3>
        <span className={`badge ${getStatusBadge(certificate.status)}`}>
          {certificate.status}
        </span>
      </div>

      <div className="certificate-body">
        {/* Student photo + name row */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 16,
          marginBottom: 18, paddingBottom: 16,
          borderBottom: '1px solid #e5e7eb'
        }}>
          {photoUrl ? (
            <img
              src={photoUrl}
              alt="Student"
              onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
              style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '3px solid #1a237e', flexShrink: 0 }}
            />
          ) : null}
          <div style={{
            width: 80, height: 80, borderRadius: '50%', background: '#e3f2fd',
            alignItems: 'center', justifyContent: 'center', fontSize: 36,
            border: '3px solid #90caf9', flexShrink: 0,
            display: photoUrl ? 'none' : 'flex'
          }}>👤</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18, color: '#1a237e' }}>
              {certificate.student_name}
            </div>
            <div style={{ fontSize: 12, color: '#6b7280' }}>
              Student ID: {certificate.student_code || certificate.student_id}
            </div>
            <div style={{ fontSize: 12, color: '#6b7280' }}>{certificate.institution_name}</div>
          </div>
        </div>

        {/* Certificate details */}
        <div className="certificate-field"><label>Certificate ID:</label><span style={{ fontFamily: 'monospace', fontSize: 13 }}>{certificate.certificate_id}</span></div>
        <div className="certificate-field"><label>Program:</label><span>{certificate.program}</span></div>
        <div className="certificate-field"><label>Level:</label><span>{certificate.level}</span></div>
        {certificate.gpa && <div className="certificate-field"><label>GPA:</label><span>{certificate.gpa}</span></div>}
        {certificate.grade && <div className="certificate-field"><label>Grade:</label><span>{certificate.grade}</span></div>}
        <div className="certificate-field"><label>Issue Date:</label><span>{formatDate(certificate.issue_date)}</span></div>
        {certificate.expiry_date && <div className="certificate-field"><label>Expiry Date:</label><span>{formatDate(certificate.expiry_date)}</span></div>}

        {/* QR Code — always at bottom */}
        {qrUrl && (
          <div style={{
            marginTop: 20, paddingTop: 16, borderTop: '1px solid #e5e7eb',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6
          }}>
            <img
              src={qrUrl}
              alt="QR Code"
              style={{ width: 130, height: 130 }}
              onError={(e) => { e.target.parentElement.style.display = 'none'; }}
            />
            <span style={{ fontSize: 11, color: '#9ca3af' }}>Scan to verify</span>
          </div>
        )}
      </div>

      {/* Download button */}
      {certificate.status === 'ACTIVE' && (
        <div className="certificate-actions">
          <button className="btn btn-primary" onClick={handleDownload}>
            📄 Download Certificate (PDF)
          </button>
        </div>
      )}
    </div>
  );
};

export default CertificateCard;
