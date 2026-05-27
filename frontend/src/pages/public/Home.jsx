import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import hero1 from '../../assets/hero1.jpg';
import hero2 from '../../assets/hero2.jpg';
import hero3 from '../../assets/hero3.jpg';
import './Home.css';

const SLIDES = [
  { img: hero1, label: 'Empowering Students',      icon: '🎓' },
  { img: hero2, label: 'Trusted by Institutions',  icon: '🏫' },
  { img: hero3, label: 'Verified Nationwide',       icon: '📜' },
];

const Home = () => {
  const { t } = useLanguage();
  const [current, setCurrent] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setCurrent(prev => (prev + 1) % SLIDES.length);
        setFading(false);
      }, 600);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const goTo = (i) => {
    if (i === current) return;
    setFading(true);
    setTimeout(() => { setCurrent(i); setFading(false); }, 400);
  };

  return (
    <div>
      {/* ── Hero ── */}
      <div className="home-hero">

        {/* Full-rectangle background — current image */}
        <div
          className={`hero-bg ${fading ? 'hero-bg-fade' : ''}`}
          style={{ backgroundImage: `url(${SLIDES[current].img})` }}
        />

        {/* Green overlay — keeps text readable */}
        <div className="hero-overlay" />

        {/* Content */}
        <div className="hero-content">
          {/* Slide badge */}
          <div className="hero-badge">
            <span>{SLIDES[current].icon}</span>
            <span>{SLIDES[current].label}</span>
          </div>

          <h1 className="home-hero-title">{t('heroTitle')}</h1>
          <p className="home-hero-subtitle">{t('heroSubtitle')}</p>

          <div className="home-hero-actions">
            <Link to="/verify" className="btn-hero-primary">{t('verifyCertificate')}</Link>
            <Link to="/login"  className="btn-hero-secondary">{t('login')}</Link>
          </div>

          {/* Dots */}
          <div className="hero-dots">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                className={`hero-dot ${i === current ? 'active' : ''}`}
                onClick={() => goTo(i)}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Stats strip */}
        <div className="hero-stats">
          {[
            { num: '500+',  label: 'Institutions' },
            { num: '50K+',  label: 'Students' },
            { num: '120K+', label: 'Certificates' },
            { num: '99.9%', label: 'Uptime' },
          ].map((s, i, arr) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
              <div className="hero-stat">
                <span className="hero-stat-num">{s.num}</span>
                <span className="hero-stat-label">{s.label}</span>
              </div>
              {i < arr.length - 1 && <div className="hero-stat-divider" />}
            </div>
          ))}
        </div>
      </div>

      {/* ── Feature Cards ── */}
      <div className="home-cards">
        {[
          { icon: '🎓', title: t('forStudents'),     desc: t('forStudentsDesc') },
          { icon: '🏫', title: t('forInstitutions'), desc: t('forInstitutionsDesc') },
          { icon: '🔍', title: t('forVerifiers'),    desc: t('forVerifiersDesc') },
          { icon: '🏛️', title: t('forMinistry'),     desc: t('forMinistryDesc') },
        ].map((card, i) => (
          <div className="home-card" key={i}>
            <div className="home-card-icon">{card.icon}</div>
            <h3>{card.title}</h3>
            <p>{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
