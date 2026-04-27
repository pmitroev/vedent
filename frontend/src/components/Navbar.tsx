import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from 'react-i18next';

const ToothIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'scaleY(-1)' }}>
    <path d="M12 2C9.5 2 7.5 3.5 7 5.5C6.5 7.5 6 9 5.5 11C5 13 4.5 15.5 5 17.5C5.5 19.5 6.5 21 8 21.5C9.5 22 10.5 21 11 19C11.5 17 11.5 15 12 15C12.5 15 12.5 17 13 19C13.5 21 14.5 22 16 21.5C17.5 21 18.5 19.5 19 17.5C19.5 15.5 19 13 18.5 11C18 9 17.5 7.5 17 5.5C16.5 3.5 14.5 2 12 2Z" />
  </svg>
);

const SunIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
  </svg>
);

const MoonIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
);

const Navbar: React.FC = React.memo(() => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    if (!isAdmin) return;
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, [isAdmin]);

  const handleLogout = () => { logout(); navigate('/'); };
  const toggleLanguage = () => i18n.changeLanguage(i18n.language === 'bg' ? 'en' : 'bg');

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

  const navLink = 'px-3 py-1.5 text-sm rounded-md transition-colors';
  const inactiveStyle: React.CSSProperties = { color: 'var(--vd-text2)' };

  return (
    <nav style={{ background: 'var(--vd-surface)', borderBottom: '1px solid var(--vd-border)' }}
      className="fixed top-0 z-50 w-full shadow-lg backdrop-blur-md">
      <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="flex justify-between" style={{ height: 52 }}>
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <span style={{ color: 'var(--vd-teal)' }}><ToothIcon className="w-4 h-4" /></span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '3px', fontWeight: 500, color: 'var(--vd-text)' }}>
                VEDENT
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="items-center hidden gap-1 md:flex">
            {isAdmin && (
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: 'var(--vd-teal)', marginRight: 8 }}>
                {formatTime(currentTime)}
              </span>
            )}

            <Link to="/" className={navLink} style={inactiveStyle}>{t('navbar.home')}</Link>

            {isAuthenticated ? (
              <>
                {!isAdmin && (
                  <>
                    <Link to="/booking" className={navLink} style={inactiveStyle}>{t('navbar.bookAppointment')}</Link>
                    <Link to="/profile" className={navLink} style={inactiveStyle}>{t('navbar.myProfile')}</Link>
                  </>
                )}
                {isAdmin && (
                  <>
                    <Link to="/admin" className={navLink} style={inactiveStyle}>{t('navbar.appointments')}</Link>
                    <Link to="/admin/patients" className={navLink} style={inactiveStyle}>{t('navbar.patients')}</Link>
                  </>
                )}
                <div className="flex items-center gap-3 pl-4 ml-4" style={{ borderLeft: '1px solid var(--vd-border)' }}>
                  <span style={{ fontSize: 13, color: 'var(--vd-text2)' }}>
                    {t('navbar.hi')}, {isAdmin ? 'Dr. ' : ''}{user?.lastName}
                  </span>
                  <button onClick={handleLogout}
                    style={{ background: 'var(--vd-surface2)', border: '1px solid var(--vd-border)', color: 'var(--vd-text2)', fontSize: 13, borderRadius: 6, padding: '5px 12px', cursor: 'pointer' }}>
                    {t('navbar.logout')}
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className={navLink} style={inactiveStyle}>{t('navbar.signIn')}</Link>
                <button onClick={() => navigate('/register')}
                  style={{ background: 'var(--vd-teal)', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', marginLeft: 4 }}>
                  {t('navbar.signUp')}
                </button>
              </>
            )}

            <button
              onClick={toggleTheme}
              title={isDark ? t('navbar.switchToLight') : t('navbar.switchToDark')}
              style={{ display: 'flex', alignItems: 'center', gap: 6, border: '1px solid var(--vd-border)', color: 'var(--vd-text2)', fontSize: 12, fontWeight: 500, borderRadius: 7, padding: '5px 11px', background: 'var(--vd-surface)', cursor: 'pointer', marginLeft: 8, transition: 'all .2s' }}
            >
              <span style={{ color: 'var(--vd-teal)', display: 'flex' }}>
                {isDark ? <SunIcon /> : <MoonIcon />}
              </span>
        
            </button>

            <button onClick={toggleLanguage}
              style={{ border: '1px solid var(--vd-border)', color: 'var(--vd-text3)', fontSize: 11, borderRadius: 5, padding: '3px 8px', background: 'none', cursor: 'pointer', marginLeft: 4 }}>
              {i18n.language === 'bg' ? 'EN' : 'BG'}
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{ color: 'var(--vd-text2)', background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="pb-4 md:hidden" style={{ borderTop: '1px solid var(--vd-border)' }}>
            <div className="flex flex-col gap-1 pt-3">
              {isAdmin && (
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: 'var(--vd-teal)', padding: '6px 12px' }}>
                  {formatTime(currentTime)}
                </span>
              )}
              <Link to="/" className="px-3 py-2 text-sm rounded-md" style={inactiveStyle} onClick={() => setMobileMenuOpen(false)}>{t('navbar.home')}</Link>
              {isAuthenticated ? (
                <>
                  {!isAdmin && (
                    <>
                      <Link to="/booking" className="px-3 py-2 text-sm rounded-md" style={inactiveStyle} onClick={() => setMobileMenuOpen(false)}>{t('navbar.bookAppointment')}</Link>
                      <Link to="/profile" className="px-3 py-2 text-sm rounded-md" style={inactiveStyle} onClick={() => setMobileMenuOpen(false)}>{t('navbar.myProfile')}</Link>
                    </>
                  )}
                  {isAdmin && (
                    <>
                      <Link to="/admin" className="px-3 py-2 text-sm rounded-md" style={inactiveStyle} onClick={() => setMobileMenuOpen(false)}>{t('navbar.appointments')}</Link>
                      <Link to="/admin/patients" className="px-3 py-2 text-sm rounded-md" style={inactiveStyle} onClick={() => setMobileMenuOpen(false)}>{t('navbar.patients')}</Link>
                    </>
                  )}
                  <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="px-3 py-2 text-sm text-left rounded-md" style={inactiveStyle}>
                    {t('navbar.logout')}
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="px-3 py-2 text-sm rounded-md" style={inactiveStyle} onClick={() => setMobileMenuOpen(false)}>{t('navbar.signIn')}</Link>
                  <Link to="/register" className="px-3 py-2 text-sm rounded-md" style={inactiveStyle} onClick={() => setMobileMenuOpen(false)}>{t('navbar.signUp')}</Link>
                </>
              )}
              <button onClick={() => { toggleTheme(); setMobileMenuOpen(false); }} className="px-3 py-2 text-sm text-left rounded-md" style={{ color: 'var(--vd-text2)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: 'var(--vd-teal)', display: 'flex' }}>{isDark ? <SunIcon /> : <MoonIcon />}</span>
                {isDark ? t('navbar.lightMode') : t('navbar.darkMode')}
              </button>
              <button onClick={() => { toggleLanguage(); setMobileMenuOpen(false); }} className="px-3 py-2 text-sm text-left rounded-md" style={{ color: 'var(--vd-text3)' }}>
                {i18n.language === 'bg' ? '🇬🇧 English' : '🇧🇬 Български'}
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
});

export default Navbar;
