import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { useLanguage } from '../context/LanguageContext';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const { lang, setLang, t } = useLanguage();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'ADMIN':    return '/admin/dashboard';
      case 'SCHOOL':   return '/school/dashboard';
      case 'STUDENT':  return '/student/dashboard';
      case 'VERIFIER': return '/verifier/verify';
      default:         return '/';
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo + Brand */}
        <Link to={getDashboardPath()} className="navbar-brand">
          <div className="navbar-logo">🎓</div>
          <span className="navbar-title">Certificate Verification</span>
        </Link>

        {/* Nav links */}
        <div className="navbar-menu">
          <Link to="/" className="navbar-link">{t('home')}</Link>
          <Link to="/about" className="navbar-link">{t('aboutUs')}</Link>
          <Link to="/verify" className="navbar-link">{t('verify')}</Link>
          <Link to="/contact" className="navbar-link">{t('contact')}</Link>

          {/* Language dropdown */}
          <div className="lang-dropdown-wrapper">
            <select
              className="lang-dropdown"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              title={t('selectLanguage')}
            >
              <option value="en">🌐 English</option>
              <option value="am">🌐 አማርኛ</option>
            </select>
          </div>

          {!user ? (
            <Link to="/login" className="btn btn-nav-login">{t('login')}</Link>
          ) : (
            <div className="navbar-user-area">
              <Link to={getDashboardPath()} className="navbar-user-info">
                <span className="navbar-user-avatar">
                  {user.full_name?.charAt(0).toUpperCase()}
                </span>
                <span className="navbar-user-name">{user.full_name}</span>
                <span className="navbar-user-role">{user.role}</span>
              </Link>
              <button onClick={handleLogout} className="btn btn-nav-logout">
                {t('logout')}
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
