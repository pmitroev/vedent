import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDailyAppointments } from '../services/api';
import { getAdminHomeTargetDate, formatDateISO, isSameDay } from '../utils/schedule';
import { useTranslation } from 'react-i18next';

interface Appointment {
  _id: string;
  patient: { firstName: string; lastName: string };
  timeSlot: string;
  reason: string;
}

const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const Home: React.FC = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [nextAppointment, setNextAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [targetDate, setTargetDate] = useState<Date>(new Date());
  const [isShowingToday, setIsShowingToday] = useState(true);

  const fetchAppointments = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const now = new Date();
      const target = getAdminHomeTargetDate(now);
      setTargetDate(target);
      setIsShowingToday(isSameDay(target, now));
      const dateStr = formatDateISO(target);
      const data = await getDailyAppointments(dateStr);
      setAppointments(data || []);
      if (isSameDay(target, now)) {
        const cur = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        const upcoming = (data || []).filter((a: Appointment) => a.timeSlot >= cur);
        setNextAppointment(upcoming.length > 0 ? upcoming[0] : null);
      } else {
        setNextAppointment((data || []).length > 0 ? data[0] : null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const handleBook = () => navigate(isAuthenticated ? '/booking' : '/login');

  const getWeekday = (date: Date, fmt: 'short' | 'long' = 'long') =>
    date.toLocaleDateString(i18n.language === 'bg' ? 'bg-BG' : 'en-US', { weekday: fmt });

  // ── Admin summary ──────────────────────────────────────────────────────────
  if (isAdmin) {
    return (
      <div className="min-h-screen pt-16" style={{ background: 'var(--vd-bg)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* Next appointment */}
          <div style={{ background: 'var(--vd-surface)', border: '1px solid var(--vd-border)', borderRadius: 12 }} className="p-6 mb-6">
            <p style={{ fontSize: 12, color: 'var(--vd-text2)', marginBottom: 8 }}>
              {isShowingToday ? t('home.nextAppointment') : `${t('home.firstOn')} ${getWeekday(targetDate, 'short')}`}
            </p>
            {loading ? (
              <div className="animate-pulse h-10 rounded" style={{ background: 'var(--vd-surface2)' }} />
            ) : nextAppointment ? (
              <div>
                <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 24, fontWeight: 700, color: 'var(--vd-teal)' }}>{nextAppointment.timeSlot}</p>
                <p style={{ color: 'var(--vd-text)', fontWeight: 500, marginTop: 4 }}>{nextAppointment.patient.firstName} {nextAppointment.patient.lastName}</p>
                <p style={{ color: 'var(--vd-text2)', fontSize: 13 }}>{nextAppointment.reason}</p>
              </div>
            ) : (
              <p style={{ color: 'var(--vd-text3)' }}>
                {isShowingToday ? t('home.noMoreAppointmentsToday') : t('home.noAppointmentsScheduled')}
              </p>
            )}
          </div>

          {/* Stats + CTA */}
          <div style={{ background: 'var(--vd-teal-bg)', border: '1.5px solid var(--vd-teal-bdr)', borderRadius: 12 }} className="p-6 mb-6 flex items-center justify-between gap-4">
            <div>
              <p style={{ fontSize: 12, color: 'var(--vd-text2)', marginBottom: 4 }}>
                {isShowingToday ? t('home.todaysSchedule') : `${getWeekday(targetDate)} — ${t('home.schedule')}`}
              </p>
              <p style={{ fontSize: 36, fontWeight: 700, color: 'var(--vd-text)', lineHeight: 1 }}>
                {loading ? '…' : appointments.length}{' '}
                <span style={{ fontSize: 16, fontWeight: 400, color: 'var(--vd-text2)' }}>{t('home.appointmentsCount')}</span>
              </p>
              {!isShowingToday && (
                <p style={{ fontSize: 11, color: 'var(--vd-text3)', marginTop: 4 }}>
                  {targetDate.toLocaleDateString(i18n.language === 'bg' ? 'bg-BG' : 'en-US', { month: 'short', day: 'numeric' })}
                </p>
              )}
            </div>
            <Link to="/admin"
              style={{ background: 'var(--vd-teal)', color: '#fff', borderRadius: 7, padding: '10px 20px', fontSize: 14, fontWeight: 600, textDecoration: 'none', flexShrink: 0 }}>
              {t('home.viewAllAppointments')}
            </Link>
          </div>

          {/* Quick list */}
          {!loading && appointments.length > 0 && (
            <div style={{ background: 'var(--vd-surface)', border: '1px solid var(--vd-border)', borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--vd-border-dim)' }}>
                <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--vd-text)' }}>
                  {isShowingToday ? t('home.todaysAppointments') : `${getWeekday(targetDate)} — ${t('navbar.appointments')}`}
                </h3>
              </div>
              {appointments.slice(0, 5).map((apt) => (
                <div key={apt._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px', borderBottom: '1px solid var(--vd-border-dim)' }}>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: 'var(--vd-teal)', width: 48, flexShrink: 0 }}>{apt.timeSlot}</span>
                  <span style={{ color: 'var(--vd-text)', fontWeight: 500, flex: 1 }}>{apt.patient.firstName} {apt.patient.lastName}</span>
                  <span style={{ color: 'var(--vd-text3)', fontSize: 13 }}>{apt.reason}</span>
                </div>
              ))}
              {appointments.length > 5 && (
                <div style={{ padding: '10px 20px', textAlign: 'center' }}>
                  <Link to="/admin" style={{ color: 'var(--vd-teal)', fontSize: 13, fontWeight: 500, textDecoration: 'none' }}>{t('home.viewAllAppointments')}</Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Patient / public view ──────────────────────────────────────────────────
  return (
    <div className="min-h-screen" style={{ background: 'var(--vd-bg)', paddingTop: 52 }}>

      {/* Hero */}
      <section style={{ padding: '36px 24px 28px', borderBottom: '1px solid var(--vd-border-dim)', maxWidth: 640, margin: '0 auto' }}>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: 'var(--vd-teal)', letterSpacing: '2.5px', textTransform: 'uppercase', marginBottom: 14 }}>
          — {t('home.dentalPractice', 'Dental Practice')}
        </div>
        <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 700, color: 'var(--vd-text)', lineHeight: 1.05, letterSpacing: '-0.6px', marginBottom: 14 }}>
          {t('home.heroTitle1')}<br />
          <span style={{ color: 'var(--vd-teal)' }}>{t('home.heroTitle2')}</span>
        </h1>
        <p style={{ fontSize: 14, color: 'var(--vd-text2)', lineHeight: 1.65, maxWidth: 360, marginBottom: 24 }}>
          {t('home.heroSubtitle')}
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button onClick={handleBook}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--vd-teal)', color: '#fff', border: 'none', borderRadius: 6, padding: '11px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            <CalendarIcon /> {t('home.bookAppointment')}
          </button>
          <button
            style={{ background: 'transparent', color: 'var(--vd-text2)', border: '1px solid var(--vd-border)', borderRadius: 6, padding: '11px 18px', fontSize: 14, cursor: 'pointer' }}>
            {t('home.learnMore', 'Learn more')}
          </button>
        </div>

        {!isAuthenticated && (
          <p style={{ marginTop: 12, fontSize: 12, color: 'var(--vd-text3)' }}>
            {t('home.alreadyHaveAccount')}{' '}
            <Link to="/login" style={{ color: 'var(--vd-teal)', fontWeight: 500 }}>{t('navbar.signIn')}</Link>
          </p>
        )}

        {/* Trust signals */}
        <div style={{ display: 'flex', marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--vd-border-dim)' }}>
          {[['★★★★★', '200+ reviews'], ['10 yrs', 'experience'], ['Same-day', 'slots available']].map(([v, l], i) => (
            <div key={i} style={{ flex: 1, borderRight: i < 2 ? '1px solid var(--vd-border-dim)' : 'none', paddingLeft: i > 0 ? 16 : 0, paddingRight: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-text)' }}>{v}</div>
              <div style={{ fontSize: 11, color: 'var(--vd-text3)', marginTop: 2 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '28px 24px', maxWidth: 640, margin: '0 auto' }}>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: 'var(--vd-text3)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 20 }}>
          {t('home.whyChooseUs')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {[
            [t('home.easyScheduling'), t('home.easySchedulingDesc')],
            [t('home.expertCare'), t('home.expertCareDesc')],
            [t('home.patientComfort'), t('home.patientComfortDesc')],
          ].map(([title, desc], i) => (
            <div key={i} style={{ display: 'flex', gap: 16, paddingLeft: 14, borderLeft: '2px solid var(--vd-teal)' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--vd-text)', marginBottom: 4 }}>{title}</div>
                <div style={{ fontSize: 13, color: 'var(--vd-text2)', lineHeight: 1.6 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section style={{ padding: '0 24px 32px', maxWidth: 640, margin: '0 auto' }}>
        <div style={{ border: '1px solid var(--vd-teal-bdr)', borderRadius: 10, padding: '18px 20px', background: 'var(--vd-teal-bg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--vd-text)', marginBottom: 4 }}>{t('home.readyForHealthierSmile')}</div>
            <div style={{ fontSize: 12, color: 'var(--vd-text2)' }}>{t('home.scheduleToday')}</div>
          </div>
          <button onClick={handleBook}
            style={{ background: 'var(--vd-teal)', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>
            {t('home.getStarted')} →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '16px 24px', borderTop: '1px solid var(--vd-border-dim)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 640, margin: '0 auto' }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: 'var(--vd-text3)', letterSpacing: 2 }}>VEDENT</span>
        <span style={{ fontSize: 11, color: 'var(--vd-text3)' }}>© 2026 Vedent. {t('home.allRightsReserved')}</span>
      </footer>
    </div>
  );
};

export default Home;
