const AboutUs = () => {
  return (
    <div className="container">
      <div className="card">
        <h1 style={{ marginBottom: '20px', color: '#2c3e50' }}>About Us</h1>
        
        <div style={{ lineHeight: '1.8' }}>
          <h2 style={{ marginTop: '30px', marginBottom: '15px' }}>Our Mission</h2>
          <p>
            The Academic & Certificate Verification System is a comprehensive platform designed to 
            streamline the process of academic record management and certificate verification. Our 
            mission is to provide a secure, transparent, and efficient system for educational 
            institutions, students, and employers.
          </p>

          <h2 style={{ marginTop: '30px', marginBottom: '15px' }}>What We Do</h2>
          <p>
            We provide a centralized platform that enables:
          </p>
          <ul style={{ marginLeft: '20px', marginTop: '10px' }}>
            <li>Educational institutions to register students and submit academic records</li>
            <li>Ministry of Education to review and approve academic submissions</li>
            <li>Automated certificate issuance with QR code verification</li>
            <li>Public certificate verification without requiring login</li>
            <li>Secure correction request system for academic and certificate data</li>
            <li>Comprehensive verification logging for transparency</li>
          </ul>

          <h2 style={{ marginTop: '30px', marginBottom: '15px' }}>Our System</h2>
          <p>
            Built with modern technology and security best practices, our system ensures:
          </p>
          <ul style={{ marginLeft: '20px', marginTop: '10px' }}>
            <li><strong>Security:</strong> JWT authentication, encrypted passwords, role-based access</li>
            <li><strong>Transparency:</strong> All verification attempts are logged</li>
            <li><strong>Accessibility:</strong> Public verification available to everyone</li>
            <li><strong>Efficiency:</strong> Streamlined workflows for all stakeholders</li>
            <li><strong>Reliability:</strong> Production-grade architecture and database design</li>
          </ul>

          <h2 style={{ marginTop: '30px', marginBottom: '15px' }}>Who We Serve</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '20px' }}>
            <div style={{ padding: '15px', background: '#e3f2fd', borderRadius: '8px' }}>
              <h3>Students</h3>
              <p>Access your academic records and certificates anytime, anywhere.</p>
            </div>
            <div style={{ padding: '15px', background: '#e8f5e9', borderRadius: '8px' }}>
              <h3>Institutions</h3>
              <p>Manage student records and submit academic data efficiently.</p>
            </div>
            <div style={{ padding: '15px', background: '#f3e5f5', borderRadius: '8px' }}>
              <h3>Ministry</h3>
              <p>Oversee the entire system, issue certificates, and maintain standards.</p>
            </div>
            <div style={{ padding: '15px', background: '#fff3e0', borderRadius: '8px' }}>
              <h3>Employers</h3>
              <p>Verify candidate credentials instantly and securely.</p>
            </div>
          </div>

          <h2 style={{ marginTop: '30px', marginBottom: '15px' }}>Our Commitment</h2>
          <p>
            We are committed to maintaining the highest standards of data security, privacy, and 
            system reliability. Our platform is continuously updated to meet evolving needs and 
            incorporate the latest security practices.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
