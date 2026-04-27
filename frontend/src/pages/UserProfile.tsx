import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getUserProfile, cancelAppointment } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import ConfirmDialog from '../components/ConfirmDialog';
import AppointmentCardSkeleton from '../components/skeletons/AppointmentCardSkeleton';

interface Appointment {
  _id: string;
  date: string;
  timeSlot: string;
  reason: string;
  status: string;
}

const ArrowLeft = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const Badge: React.FC<{ label: string; color: string; bg: string; borderColor: string }> = ({ label, color, bg, borderColor }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 10px', background: bg, color, border: `1px solid ${borderColor}`, borderRadius: 20, fontSize: 10, fontWeight: 500, letterSpacing: 0.2, whiteSpace: 'nowrap' }}>
    {label}
  </span>
);

const Divider = () => <div style={{ borderTop: '1px solid var(--vd-border-dim)' }} />;

const UserProfile: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchUserProfile = useCallback(async () => {
    if (!user) return;
    try {
      const data = await getUserProfile(user.id);
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchUserProfile(); }, [fetchUserProfile]);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString(i18n.language === 'bg' ? 'bg-BG' : 'en-US', {
      weekday: 'short', month: 'short', day: 'numeric'
    });

  const isUpcoming = (dateString: string) => new Date(dateString) > new Date();

  const canCancel = (dateString: string) => {
    const hoursUntil = (new Date(dateString).getTime() - Date.now()) / 3_600_000;
    return hoursUntil >= 24;
  };

  const handleCancelClick = (id: string) => { setAppointmentToCancel(id); setCancelDialogOpen(true); };

  const handleConfirmCancel = async () => {
    if (!appointmentToCancel || !user) return;
    try {
      setCancelling(true);
      await cancelAppointment(appointmentToCancel, user.id);
      setAppointments(appointments.map(a => a._id === appointmentToCancel ? { ...a, status: 'cancelled' } : a));
      toast.success(t('profile.cancelSuccess'));
    } catch (err: any) {
      toast.error(err.response?.data?.message || t('profile.cancelError'));
    } finally {
      setCancelling(false);
      setCancelDialogOpen(false);
      setAppointmentToCancel(null);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--vd-bg)', paddingTop: 52 }}>
        <div style={{ maxWidth: 560, margin: '0 auto', padding: '24px 20px' }}>
          <div style={{ height: 16, background: 'var(--vd-surface2)', borderRadius: 4, width: 120, marginBottom: 16, animation: 'pulse 1.5s infinite' }} />
          <div style={{ background: 'var(--vd-surface)', border: '1px solid var(--vd-border)', borderRadius: 12, padding: 24, marginBottom: 20, animation: 'pulse 1.5s infinite' }}>
            <div style={{ height: 48, background: 'var(--vd-surface2)', borderRadius: 8 }} />
          </div>
          {[1, 2, 3].map(i => <AppointmentCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--vd-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--vd-text)', marginBottom: 12 }}>{t('profile.profileNotFound')}</h1>
          <Link to="/" style={{ color: 'var(--vd-teal)' }}>{t('profile.backToHome')}</Link>
        </div>
      </div>
    );
  }

  const upcomingAppointments = appointments.filter(a => isUpcoming(a.date) && a.status !== 'cancelled');
  const pastAppointments = appointments.filter(a => !isUpcoming(a.date) || a.status === 'cancelled');
  const nextAppt = upcomingAppointments[0] ?? null;
  const restUpcoming = upcomingAppointments.slice(1);

  const initials = `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--vd-bg)', paddingTop: 52 }}>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '20px 20px 48px' }}>

        <button onClick={() => window.history.back()}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--vd-teal)', fontSize: 13, cursor: 'pointer', padding: 0, marginBottom: 20 }}>
          <ArrowLeft /> {t('profile.backToHome')}
        </button>

        {/* User info row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingBottom: 18, borderBottom: '1px solid var(--vd-border-dim)', marginBottom: 20 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--vd-teal-bg)', border: '2px solid var(--vd-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: 'var(--vd-teal)', flexShrink: 0 }}>
            {initials}
          </div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--vd-text)' }}>{user.firstName} {user.lastName}</div>
            <div style={{ fontSize: 12, color: 'var(--vd-text2)', marginTop: 2 }}>
              {user.email}{user.phone ? ` · ${user.phone}` : ''}
            </div>
          </div>
        </div>

        {/* Next appointment hero card */}
        {nextAppt && (
          <div style={{ border: '1.5px solid var(--vd-teal-bdr)', borderRadius: 10, padding: '16px 18px', marginBottom: 24, background: 'var(--vd-teal-bg)' }}>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: 'var(--vd-teal)', letterSpacing: '2.5px', textTransform: 'uppercase', marginBottom: 12 }}>
              {t('profile.nextAppointment')}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--vd-text)', letterSpacing: '-0.3px', fontFamily: "'DM Mono', monospace" }}>
                  {formatDate(nextAppt.date)} · {nextAppt.timeSlot}
                </div>
                <div style={{ fontSize: 13, color: 'var(--vd-text2)', marginTop: 4 }}>{nextAppt.reason}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end', flexShrink: 0 }}>
                <Badge label={t('profile.statusScheduled')} color="var(--vd-teal)" bg="rgba(43,171,150,0.1)" borderColor="rgba(43,171,150,0.3)" />
                {nextAppt.status === 'scheduled' && canCancel(nextAppt.date) && (
                  <button onClick={() => handleCancelClick(nextAppt._id)} disabled={cancelling}
                    style={{ background: 'none', border: '1px solid rgba(248,81,73,0.4)', borderRadius: 5, color: 'var(--vd-red)', fontSize: 11, padding: '4px 12px', cursor: 'pointer' }}>
                    {t('profile.cancelAppointment')}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Upcoming list */}
        {restUpcoming.length > 0 && (
          <>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: 'var(--vd-text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12 }}>
              {t('profile.upcomingAppointments')}
            </div>
            <div style={{ marginBottom: 24 }}>
              {restUpcoming.map((apt, i) => (
                <div key={apt._id}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '11px 0' }}>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: 'var(--vd-teal)', width: 44, flexShrink: 0 }}>{apt.timeSlot}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-text)' }}>{formatDate(apt.date)}</div>
                      <div style={{ fontSize: 12, color: 'var(--vd-text2)', marginTop: 1 }}>{apt.reason}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                      <Badge label={t('profile.statusScheduled')} color="var(--vd-teal)" bg="rgba(43,171,150,0.1)" borderColor="rgba(43,171,150,0.3)" />
                      {apt.status === 'scheduled' && canCancel(apt.date) && (
                        <button onClick={() => handleCancelClick(apt._id)} disabled={cancelling}
                          style={{ background: 'none', border: '1px solid rgba(248,81,73,0.3)', borderRadius: 4, color: 'var(--vd-red)', fontSize: 10, padding: '2px 8px', cursor: 'pointer' }}>
                          {t('profile.cancelAppointment')}
                        </button>
                      )}
                      {apt.status === 'scheduled' && !canCancel(apt.date) && (
                        <span style={{ fontSize: 10, color: 'var(--vd-amber)' }}>{t('profile.cancelDeadlinePassed')}</span>
                      )}
                    </div>
                  </div>
                  {i < restUpcoming.length - 1 && <Divider />}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Empty upcoming state */}
        {upcomingAppointments.length === 0 && (
          <div style={{ textAlign: 'center', padding: '28px 0', marginBottom: 24 }}>
            <p style={{ color: 'var(--vd-text2)', fontSize: 14, marginBottom: 8 }}>{t('profile.noUpcomingAppointments')}</p>
            <p style={{ color: 'var(--vd-text3)', fontSize: 13 }}>{t('profile.noUpcomingDescription')}</p>
          </div>
        )}

        {/* Past appointments */}
        {pastAppointments.length > 0 && (
          <>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: 'var(--vd-text3)', letterSpacing: '1.5px', textTransform: 'uppercase', margin: '8px 0 12px' }}>
              {t('profile.pastAppointments')}
            </div>
            <div style={{ opacity: 0.6 }}>
              {pastAppointments.map((apt, i) => (
                <div key={apt._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0' }}>
                    <div>
                      <span style={{ fontSize: 13, color: 'var(--vd-text2)' }}>{formatDate(apt.date)}</span>
                      <span style={{ fontSize: 13, color: 'var(--vd-text3)', marginLeft: 8 }}>— {apt.reason}</span>
                    </div>
                    {apt.status === 'completed' && (
                      <Badge label={t('profile.statusCompleted')} color="var(--vd-green)" bg="var(--vd-green-bg)" borderColor="rgba(63,185,80,0.3)" />
                    )}
                    {apt.status === 'cancelled' && (
                      <Badge label={t('profile.statusCancelled')} color="var(--vd-red)" bg="var(--vd-red-bg)" borderColor="rgba(248,81,73,0.3)" />
                    )}
                  </div>
                  {i < pastAppointments.length - 1 && <Divider />}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Book CTA */}
        <Link to="/booking"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: 'var(--vd-teal)', color: '#fff', borderRadius: 7, padding: '13px', fontSize: 14, fontWeight: 600, textDecoration: 'none', marginTop: 28 }}>
          <PlusIcon /> {t('profile.bookNewAppointment')}
        </Link>
      </div>

      <ConfirmDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        title={t('confirmCancelPatient.title')}
        description={t('confirmCancelPatient.description')}
        confirmLabel={t('confirmCancelPatient.confirm')}
        cancelLabel={t('confirmCancelPatient.cancel')}
        onConfirm={handleConfirmCancel}
        variant="danger"
      />
    </div>
  );
};

export default UserProfile;
