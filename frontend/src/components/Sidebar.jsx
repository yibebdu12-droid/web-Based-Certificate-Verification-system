import { Link, useLocation } from 'react-router-dom';
import authService from '../services/authService';
import { useLanguage } from '../context/LanguageContext';
import './Sidebar.css';

const Sidebar = () => {
  const location = useLocation();
  const user = authService.getCurrentUser();
  const { t } = useLanguage();

  if (!user) return null;

  const getMenuItems = () => {
    switch (user.role) {
      case 'STUDENT':
        return [
          { path: '/student/dashboard',         label: `🏠 ${t('sidebarDashboard')}` },
          { path: '/student/profile',            label: `👤 ${t('sidebarMyProfile')}` },
          { path: '/student/academic-status',    label: `📚 ${t('sidebarAcademicStatus')}` },
          { path: '/student/certificates',       label: `🎓 ${t('sidebarMyCertificates')}` },
          { path: '/student/request-correction', label: `✏️ ${t('sidebarRequestCorrection')}` },
          { path: '/student/correction-status',  label: `📋 ${t('sidebarCorrectionStatus')}` },
          { path: '/settings',                   label: `⚙️ ${t('sidebarSettings')}`, divider: true },
        ];

      case 'SCHOOL':
        return [
          { path: '/school/dashboard',         label: `🏠 ${t('sidebarDashboard')}` },
          { path: '/school/register-student',  label: `➕ ${t('sidebarRegisterStudent')}` },
          { path: '/school/submit-academic',   label: `📤 ${t('sidebarSubmitAcademic')}` },
          { path: '/school/submission-status', label: `📋 ${t('sidebarSubmissionStatus')}` },
          { path: '/school/students',          label: `👥 ${t('sidebarStudentsList')}` },
          { path: '/school/corrections',       label: `✏️ ${t('sidebarCorrections')}` },
          { path: '/settings',                 label: `⚙️ ${t('sidebarSettings')}`, divider: true },
        ];

      case 'ADMIN':
        return [
          { path: '/admin/dashboard',          label: `🏠 ${t('sidebarDashboard')}` },
          { path: '/admin/review-submissions', label: `📋 ${t('sidebarReviewSubmissions')}` },
          { path: '/admin/issue-certificate',  label: `📜 ${t('sidebarIssueCertificate')}` },
          { path: '/admin/institutions',       label: `🏫 ${t('sidebarInstitutions')}` },
          { path: '/admin/users',              label: `👥 ${t('sidebarUsers')}` },
          { path: '/admin/corrections',        label: `✏️ ${t('sidebarCorrections')}` },
          { path: '/admin/verification-logs',  label: `🔍 ${t('sidebarVerificationLogs')}` },
          { path: '/admin/reports',            label: `📊 ${t('sidebarReports')}` },
          { path: '/admin/messages',           label: `💬 ${t('sidebarFeedback')}` },
          { path: '/settings',                 label: `⚙️ ${t('sidebarSettings')}`, divider: true },
        ];

      case 'VERIFIER':
        return [
          { path: '/verifier/verify', label: `🔍 ${t('sidebarVerifyCertificate')}` },
          { path: '/settings',        label: `⚙️ ${t('sidebarSettings')}`, divider: true },
        ];

      default:
        return [];
    }
  };

  const getDashboardPath = () => {
    switch (user.role) {
      case 'ADMIN':    return '/admin/dashboard';
      case 'SCHOOL':   return '/school/dashboard';
      case 'STUDENT':  return '/student/dashboard';
      case 'VERIFIER': return '/verifier/verify';
      default:         return '/';
    }
  };

  const getRoleLabel = () => {
    switch (user.role) {
      case 'ADMIN':    return t('sidebarAdminPanel');
      case 'SCHOOL':   return t('sidebarSchoolPanel');
      case 'STUDENT':  return t('sidebarStudentPanel');
      case 'VERIFIER': return t('sidebarVerifierPanel');
      default:         return `${user.role} Panel`;
    }
  };

  const menuItems = getMenuItems();

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <Link to={getDashboardPath()} className="sidebar-header-link">
          <div className="sidebar-logo">🎓</div>
          <div>
            <div className="sidebar-role-label">{getRoleLabel()}</div>
            <div className="sidebar-user-name">{user.full_name}</div>
          </div>
        </Link>
      </div>
      <ul className="sidebar-menu">
        {menuItems.map((item) => (
          <li key={item.path}>
            {item.divider && <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', margin: '8px 10px' }} />}
            <Link
              to={item.path}
              className={location.pathname === item.path ? 'active' : ''}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;
