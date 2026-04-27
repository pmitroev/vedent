import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

const ToothIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'scaleY(-1)' }}>
    <path d="M12 2C9.5 2 7.5 3.5 7 5.5C6.5 7.5 6 9 5.5 11C5 13 4.5 15.5 5 17.5C5.5 19.5 6.5 21 8 21.5C9.5 22 10.5 21 11 19C11.5 17 11.5 15 12 15C12.5 15 12.5 17 13 19C13.5 21 14.5 22 16 21.5C17.5 21 18.5 19.5 19 17.5C19.5 15.5 19 13 18.5 11C18 9 17.5 7.5 17 5.5C16.5 3.5 14.5 2 12 2Z" />
  </svg>
);

const baseInput: React.CSSProperties = {
  width: '100%',
  background: 'var(--vd-surface2)',
  border: '1px solid var(--vd-border)',
  borderRadius: 7,
  padding: '10px 13px',
  fontSize: 13,
  color: 'var(--vd-text)',
  outline: 'none',
  fontFamily: "'DM Sans', sans-serif",
  transition: 'border-color .15s, box-shadow .15s',
  boxSizing: 'border-box',
};

const Login: React.FC = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      const storedUser = localStorage.getItem('user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      navigate(userData?.role === 'admin' ? '/' : '/booking');
    } catch (err: any) {
      setError(err.response?.data?.message || t('login.failed'));
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field: string): React.CSSProperties => ({
    ...baseInput,
    border: `1px solid ${focused === field ? 'var(--vd-teal)' : 'var(--vd-border)'}`,
    boxShadow: focused === field ? '0 0 0 3px rgba(43,171,150,0.12)' : 'none',
  });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--vd-bg)', display: 'flex', flexDirection: 'column' }}>
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 24px 40px',
        paddingTop: 'calc(52px + 32px)',
      }}>
        {/* Logo mark */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 28 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: 'var(--vd-teal-bg)',
            border: '1.5px solid var(--vd-teal-bdr)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--vd-teal)', marginBottom: 12,
          }}>
            <ToothIcon />
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--vd-text)', letterSpacing: '-0.4px' }}>
            {t('login.welcomeBack')}
          </div>
          <div style={{ fontSize: 13, color: 'var(--vd-text2)', marginTop: 4 }}>
            {t('login.signInToBook')}
          </div>
        </div>

        {/* Card */}
        <div style={{
          width: '100%', maxWidth: 400,
          background: 'var(--vd-surface)',
          border: '1px solid var(--vd-border)',
          borderRadius: 12,
          padding: 24,
          display: 'flex', flexDirection: 'column', gap: 16,
        }}>
          {/* Error */}
          {error && (
            <div style={{
              background: 'var(--vd-red-bg)',
              border: '1px solid rgba(248,81,73,0.27)',
              borderRadius: 7, padding: '10px 12px',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--vd-red)" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>
              </svg>
              <span style={{ fontSize: 12, color: 'var(--vd-red)' }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Email */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--vd-text2)' }}>
                {t('login.emailAddress')}
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onFocus={() => setFocused('email')}
                onBlur={() => setFocused(null)}
                placeholder="you@example.com"
                style={inputStyle('email')}
                required
              />
            </div>

            {/* Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--vd-text2)' }}>
                {t('login.password')}
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onFocus={() => setFocused('password')}
                onBlur={() => setFocused(null)}
                placeholder="••••••••"
                style={inputStyle('password')}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', background: 'var(--vd-teal)', color: '#fff', border: 'none',
                borderRadius: 7, padding: '12px', fontSize: 14, fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer', marginTop: 4,
                opacity: loading ? 0.6 : 1, fontFamily: "'DM Sans', sans-serif",
                transition: 'opacity .15s',
              }}
            >
              {loading ? t('login.signingIn') : `${t('login.signIn')} →`}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '2px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--vd-border-dim)' }} />
            <span style={{ fontSize: 11, color: 'var(--vd-text3)' }}>{t('login.or')}</span>
            <div style={{ flex: 1, height: 1, background: 'var(--vd-border-dim)' }} />
          </div>

          {/* Register link */}
          <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--vd-text2)' }}>
            {t('login.noAccount')}{' '}
            <Link to="/register" style={{ color: 'var(--vd-teal)', fontWeight: 500, textDecoration: 'none' }}>
              {t('login.signUp')} →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
