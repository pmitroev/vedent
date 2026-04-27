import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

const ToothIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'scaleY(-1)' }}>
    <path d="M12 2C9.5 2 7.5 3.5 7 5.5C6.5 7.5 6 9 5.5 11C5 13 4.5 15.5 5 17.5C5.5 19.5 6.5 21 8 21.5C9.5 22 10.5 21 11 19C11.5 17 11.5 15 12 15C12.5 15 12.5 17 13 19C13.5 21 14.5 22 16 21.5C17.5 21 18.5 19.5 19 17.5C19.5 15.5 19 13 18.5 11C18 9 17.5 7.5 17 5.5C16.5 3.5 14.5 2 12 2Z" />
  </svg>
);

const CheckIcon: React.FC = () => (
  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
    <path d="M20 6 9 17l-5-5"/>
  </svg>
);

const XIcon: React.FC = () => (
  <svg width="7" height="7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
    <path d="M18 6 6 18M6 6l12 12"/>
  </svg>
);

const ValidationRow: React.FC<{ ok: boolean; label: string }> = ({ ok, label }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: ok ? 'var(--vd-green)' : 'var(--vd-text3)' }}>
    <span style={{
      width: 14, height: 14, borderRadius: '50%',
      background: ok ? 'rgba(63,185,80,0.12)' : 'var(--vd-surface2)',
      border: `1.5px solid ${ok ? 'var(--vd-green)' : 'var(--vd-text3)'}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      {ok ? <CheckIcon /> : <XIcon />}
    </span>
    {label}
  </div>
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

const Register: React.FC = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [focused, setFocused] = useState<string | null>(null);
  const { register } = useAuth();
  const navigate = useNavigate();

  const validation = useMemo(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[+]?[\d\s()-]{7,}$/;
    const pw = formData.password;
    const hasLen = pw.length >= 6;
    const hasUpper = /[A-Z]/.test(pw);
    const hasNum = /[0-9]/.test(pw);
    const strength = [hasLen, hasUpper, hasNum].filter(Boolean).length;
    const strengthLabel = [
      t('register.strengthWeak'),
      t('register.strengthFair'),
      t('register.strengthGood'),
      t('register.strengthStrong'),
    ][strength];
    const strengthColor = ['var(--vd-red)', 'var(--vd-amber)', 'var(--vd-amber)', 'var(--vd-green)'][strength];
    return {
      email: emailRegex.test(formData.email),
      phone: phoneRegex.test(formData.phone),
      passwordMinLength: hasLen,
      passwordUppercase: hasUpper,
      passwordNumber: hasNum,
      passwordsMatch: formData.password === formData.confirmPassword && formData.confirmPassword.length > 0,
      strength,
      strengthLabel,
      strengthColor,
    };
  }, [formData, t]);

  const isFormValid = useMemo(() =>
    formData.firstName.trim() !== '' &&
    formData.lastName.trim() !== '' &&
    validation.email &&
    validation.phone &&
    validation.passwordMinLength &&
    validation.passwordsMatch,
  [formData, validation]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleBlur = (field: string) => {
    setFocused(null);
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirmPassword) {
      setError(t('register.passwordsDoNotMatch'));
      return;
    }
    if (formData.password.length < 6) {
      setError(t('register.passwordShort'));
      return;
    }
    setLoading(true);
    try {
      await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });
      navigate('/booking');
    } catch (err: any) {
      setError(err.response?.data?.message || t('register.failedToRegister'));
    } finally {
      setLoading(false);
    }
  };

  const fieldStyle = (field: string, valid?: boolean): React.CSSProperties => {
    const isFocused = focused === field;
    const isTouched = touched[field];
    const hasValue = !!(formData as any)[field];
    let borderColor = 'var(--vd-border)';
    if (isFocused) borderColor = 'var(--vd-teal)';
    else if (isTouched && hasValue) borderColor = valid ? 'var(--vd-green)' : 'var(--vd-red)';
    return {
      ...baseInput,
      border: `1px solid ${borderColor}`,
      boxShadow: isFocused ? '0 0 0 3px rgba(43,171,150,0.12)' : 'none',
    };
  };

  const plainFieldStyle = (field: string): React.CSSProperties => ({
    ...baseInput,
    border: `1px solid ${focused === field ? 'var(--vd-teal)' : 'var(--vd-border)'}`,
    boxShadow: focused === field ? '0 0 0 3px rgba(43,171,150,0.12)' : 'none',
  });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--vd-bg)', display: 'flex', flexDirection: 'column' }}>
      <div style={{
        flex: 1,
        padding: '20px 24px 40px',
        paddingTop: 'calc(52px + 20px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        overflowY: 'auto',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 22 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 11,
            background: 'var(--vd-teal-bg)',
            border: '1.5px solid var(--vd-teal-bdr)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--vd-teal)', marginBottom: 10,
          }}>
            <ToothIcon />
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--vd-text)', letterSpacing: '-0.4px' }}>
            {t('register.createAccount')}
          </div>
          <div style={{ fontSize: 13, color: 'var(--vd-text2)', marginTop: 3 }}>
            {t('register.joinUs')}
          </div>
        </div>

        {/* Form card */}
        <div style={{
          width: '100%', maxWidth: 400,
          background: 'var(--vd-surface)',
          border: '1px solid var(--vd-border)',
          borderRadius: 12,
          padding: 20,
          display: 'flex', flexDirection: 'column', gap: 14,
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

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Name row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--vd-text2)' }}>
                  {t('register.firstName')}
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  onFocus={() => setFocused('firstName')}
                  onBlur={() => handleBlur('firstName')}
                  placeholder="Jane"
                  style={plainFieldStyle('firstName')}
                  required
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--vd-text2)' }}>
                  {t('register.lastName')}
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  onFocus={() => setFocused('lastName')}
                  onBlur={() => handleBlur('lastName')}
                  placeholder="Doe"
                  style={plainFieldStyle('lastName')}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--vd-text2)' }}>
                {t('register.emailAddress')}
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                onFocus={() => setFocused('email')}
                onBlur={() => handleBlur('email')}
                placeholder="you@example.com"
                style={fieldStyle('email', validation.email)}
                required
              />
              {touched.email && formData.email && (
                <ValidationRow
                  ok={validation.email}
                  label={validation.email ? t('validation.validEmail') : t('validation.invalidEmail')}
                />
              )}
            </div>

            {/* Phone */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--vd-text2)' }}>
                {t('register.phoneNumber')}
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                onFocus={() => setFocused('phone')}
                onBlur={() => handleBlur('phone')}
                placeholder="+359 88 000 0000"
                style={fieldStyle('phone', validation.phone)}
                required
              />
            </div>

            {/* Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--vd-text2)' }}>
                {t('register.password')}
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                onFocus={() => setFocused('password')}
                onBlur={() => handleBlur('password')}
                placeholder="••••••••"
                style={fieldStyle('password', validation.passwordMinLength && validation.passwordUppercase && validation.passwordNumber)}
                required
              />
              {formData.password && (
                <div>
                  {/* Strength bar */}
                  <div style={{ display: 'flex', gap: 3, marginBottom: 4 }}>
                    {[0, 1, 2].map(i => (
                      <div key={i} style={{
                        flex: 1, height: 3, borderRadius: 2,
                        background: i < validation.strength ? validation.strengthColor : 'var(--vd-surface2)',
                        transition: 'background .2s',
                      }} />
                    ))}
                  </div>
                  <div style={{ fontSize: 10, color: validation.strengthColor, fontFamily: "'DM Mono', monospace", marginBottom: 6 }}>
                    {validation.strengthLabel}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <ValidationRow ok={validation.passwordMinLength} label={t('validation.minLength')} />
                    <ValidationRow ok={validation.passwordUppercase} label={t('validation.uppercase')} />
                    <ValidationRow ok={validation.passwordNumber} label={t('validation.number')} />
                  </div>
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--vd-text2)' }}>
                {t('register.confirmPassword')}
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                onFocus={() => setFocused('confirmPassword')}
                onBlur={() => handleBlur('confirmPassword')}
                placeholder="••••••••"
                style={fieldStyle('confirmPassword', validation.passwordsMatch)}
                required
              />
              {touched.confirmPassword && formData.confirmPassword && (
                <ValidationRow
                  ok={validation.passwordsMatch}
                  label={validation.passwordsMatch ? t('validation.passwordsMatch') : t('validation.passwordsNoMatch')}
                />
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !isFormValid}
              style={{
                width: '100%', background: 'var(--vd-teal)', color: '#fff', border: 'none',
                borderRadius: 7, padding: '12px', fontSize: 14, fontWeight: 600,
                cursor: (loading || !isFormValid) ? 'not-allowed' : 'pointer',
                marginTop: 2,
                opacity: (loading || !isFormValid) ? 0.5 : 1,
                fontFamily: "'DM Sans', sans-serif",
                transition: 'opacity .15s',
              }}
            >
              {loading ? t('register.creatingAccount') : `${t('register.createAccountBtn')} →`}
            </button>
          </form>

          {/* Login link */}
          <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--vd-text2)' }}>
            {t('register.alreadyHaveAccount')}{' '}
            <Link to="/login" style={{ color: 'var(--vd-teal)', fontWeight: 500, textDecoration: 'none' }}>
              {t('register.signIn')} →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
