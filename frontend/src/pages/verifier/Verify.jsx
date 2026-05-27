import VerifyCertificate from '../public/VerifyCertificate';

// Verifier uses the same verification page as public
// But they are logged in, so their verifications are tracked
const Verify = () => {
  return <VerifyCertificate />;
};

export default Verify;
