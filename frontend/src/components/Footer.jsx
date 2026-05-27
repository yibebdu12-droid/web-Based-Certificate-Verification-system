import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer style={{
      background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 60%, #00695c 100%)',
      color: 'white',
      padding: '40px 20px 20px',
      marginTop: '50px'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '30px'
      }}>
        {/* About Section */}
        <div>
          <h3 style={{ marginBottom: '15px', fontSize: '18px' }}>
            Academic Verification System
          </h3>
          <p style={{ lineHeight: '1.6', color: '#ecf0f1', fontSize: '14px' }}>
            A secure and transparent platform for managing academic records and verifying 
            educational certificates. Trusted by institutions and students nationwide.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 style={{ marginBottom: '15px', fontSize: '18px' }}>Quick Links</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '10px' }}>
              <Link to="/" style={{ color: '#ecf0f1', textDecoration: 'none', fontSize: '14px' }}>
                Home
              </Link>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <Link to="/about" style={{ color: '#ecf0f1', textDecoration: 'none', fontSize: '14px' }}>
                About Us
              </Link>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <Link to="/verify" style={{ color: '#ecf0f1', textDecoration: 'none', fontSize: '14px' }}>
                Verify Certificate
              </Link>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <Link to="/contact" style={{ color: '#ecf0f1', textDecoration: 'none', fontSize: '14px' }}>
                Contact Us
              </Link>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <Link to="/login" style={{ color: '#ecf0f1', textDecoration: 'none', fontSize: '14px' }}>
                Login
              </Link>
            </li>
          </ul>
        </div>

        {/* Services */}
        <div>
          <h3 style={{ marginBottom: '15px', fontSize: '18px' }}>Our Services</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '10px', color: '#ecf0f1', fontSize: '14px' }}>
              ✓ Student Record Management
            </li>
            <li style={{ marginBottom: '10px', color: '#ecf0f1', fontSize: '14px' }}>
              ✓ Certificate Issuance
            </li>
            <li style={{ marginBottom: '10px', color: '#ecf0f1', fontSize: '14px' }}>
              ✓ Public Verification
            </li>
            <li style={{ marginBottom: '10px', color: '#ecf0f1', fontSize: '14px' }}>
              ✓ QR Code Verification
            </li>
            <li style={{ marginBottom: '10px', color: '#ecf0f1', fontSize: '14px' }}>
              ✓ Correction Management
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h3 style={{ marginBottom: '15px', fontSize: '18px' }}>Contact Info</h3>
          <div style={{ color: '#ecf0f1', fontSize: '14px', lineHeight: '1.8' }}>
            <p style={{ marginBottom: '10px' }}>
              <strong>Address:</strong><br />
              Ministry of Education<br />
              Bahirdar<br />
              Ethiopia
            </p>
            <p style={{ marginBottom: '10px' }}>
              <strong>Phone:</strong><br />
              +251929213925
            </p>
            <p style={{ marginBottom: '10px' }}>
              <strong>Email:</strong><br />
             yibebdu12@gmail.com
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div style={{
        maxWidth: '1200px',
        margin: '30px auto 0',
        paddingTop: '20px',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        textAlign: 'center',
        color: '#ecf0f1',
        fontSize: '14px'
      }}>
        <p>
          © {new Date().getFullYear()} Ministry of Education. All rights reserved. | 
          <span style={{ margin: '0 10px' }}>Privacy Policy</span> | 
          <span style={{ margin: '0 10px' }}>Terms of Service</span>
        </p>
        <p style={{ marginTop: '10px', fontSize: '12px', color: '#95a5a6' }}>
          Powered by Academic Verification System v1.0.0
        </p>
      </div>
    </footer>
  );
};

export default Footer;
