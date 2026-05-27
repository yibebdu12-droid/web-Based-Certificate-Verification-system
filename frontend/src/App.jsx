import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import authService from './services/authService';
import { LanguageProvider } from './context/LanguageContext';

// Public pages
import Home from './pages/public/Home';
import Login from './pages/public/Login';
import VerifyCertificate from './pages/public/VerifyCertificate';
import AboutUs from './pages/public/AboutUs';
import Contact from './pages/public/Contact';

// Student pages
import StudentDashboard from './pages/student/Dashboard';
import MyAcademicStatus from './pages/student/MyAcademicStatus';
import MyCertificate from './pages/student/MyCertificate';
import RequestCorrection from './pages/student/RequestCorrection';
import CorrectionStatus from './pages/student/CorrectionStatus';
import StudentProfile from './pages/student/Profile';

// School pages
import SchoolDashboard from './pages/school/Dashboard';
import RegisterStudent from './pages/school/RegisterStudent';
import SubmitAcademicData from './pages/school/SubmitAcademicData';
import SubmissionStatus from './pages/school/SubmissionStatus';
import StudentsList from './pages/school/StudentsList';
import SchoolCorrections from './pages/school/Corrections';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import ReviewSubmissions from './pages/admin/ReviewSubmissions';
import IssueCertificate from './pages/admin/IssueCertificate';
import ManageInstitutions from './pages/admin/ManageInstitutions';
import ManageUsers from './pages/admin/ManageUsers';
import AdminCorrections from './pages/admin/Corrections';
import VerificationLogs from './pages/admin/VerificationLogs';
import Reports from './pages/admin/Reports';

// Verifier pages
import Verify from './pages/verifier/Verify';

// Settings
import Settings from './pages/settings/Settings';
import AdminMessages from './pages/admin/Messages';

// Inner component so useLocation works inside Router
function AppLayout() {
  const location = useLocation();
  const [user, setUser] = useState(authService.getCurrentUser());

  // Re-check user on every route change (handles login/logout)
  useEffect(() => {
    setUser(authService.getCurrentUser());
  }, [location.pathname]);

  return (
    <div className="app">
      <Navbar onAuthChange={() => setUser(authService.getCurrentUser())} />
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)' }}>
        {user && <Sidebar />}
        <div style={{ flex: 1, padding: '20px' }}>
          <Routes>
              {/* Public routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/verify" element={<VerifyCertificate />} />
              <Route path="/verify/:certificateId" element={<VerifyCertificate />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/contact" element={<Contact />} />

              {/* Student routes */}
              <Route path="/student/dashboard" element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <StudentDashboard />
                </ProtectedRoute>
              } />
              <Route path="/student/academic-status" element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <MyAcademicStatus />
                </ProtectedRoute>
              } />
              <Route path="/student/certificates" element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <MyCertificate />
                </ProtectedRoute>
              } />
              <Route path="/student/request-correction" element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <RequestCorrection />
                </ProtectedRoute>
              } />
              <Route path="/student/correction-status" element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <CorrectionStatus />
                </ProtectedRoute>
              } />
              <Route path="/student/profile" element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <StudentProfile />
                </ProtectedRoute>
              } />

              {/* School routes */}
              <Route path="/school/dashboard" element={
                <ProtectedRoute allowedRoles={['SCHOOL']}>
                  <SchoolDashboard />
                </ProtectedRoute>
              } />
              <Route path="/school/register-student" element={
                <ProtectedRoute allowedRoles={['SCHOOL']}>
                  <RegisterStudent />
                </ProtectedRoute>
              } />
              <Route path="/school/submit-academic" element={
                <ProtectedRoute allowedRoles={['SCHOOL']}>
                  <SubmitAcademicData />
                </ProtectedRoute>
              } />
              <Route path="/school/submission-status" element={
                <ProtectedRoute allowedRoles={['SCHOOL']}>
                  <SubmissionStatus />
                </ProtectedRoute>
              } />
              <Route path="/school/students" element={
                <ProtectedRoute allowedRoles={['SCHOOL']}>
                  <StudentsList />
                </ProtectedRoute>
              } />
              <Route path="/school/corrections" element={
                <ProtectedRoute allowedRoles={['SCHOOL']}>
                  <SchoolCorrections />
                </ProtectedRoute>
              } />

              {/* Admin routes */}
              <Route path="/admin/dashboard" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/admin/review-submissions" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <ReviewSubmissions />
                </ProtectedRoute>
              } />
              <Route path="/admin/issue-certificate" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <IssueCertificate />
                </ProtectedRoute>
              } />
              <Route path="/admin/institutions" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <ManageInstitutions />
                </ProtectedRoute>
              } />
              <Route path="/admin/users" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <ManageUsers />
                </ProtectedRoute>
              } />
              <Route path="/admin/corrections" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminCorrections />
                </ProtectedRoute>
              } />
              <Route path="/admin/verification-logs" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <VerificationLogs />
                </ProtectedRoute>
              } />
              <Route path="/admin/reports" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <Reports />
                </ProtectedRoute>
              } />
              <Route path="/admin/messages" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminMessages />
                </ProtectedRoute>
              } />

              {/* Verifier routes */}
              <Route path="/verifier/verify" element={
                <ProtectedRoute allowedRoles={['VERIFIER']}>
                  <Verify />
                </ProtectedRoute>
              } />

              {/* Settings — all roles */}
              <Route path="/settings" element={
                <ProtectedRoute allowedRoles={['ADMIN', 'SCHOOL', 'STUDENT', 'VERIFIER']}>
                  <Settings />
                </ProtectedRoute>
              } />
            </Routes>
          </div>
        </div>
        <Footer />
      </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <Router>
        <AppLayout />
      </Router>
    </LanguageProvider>
  );
}

export default App;
