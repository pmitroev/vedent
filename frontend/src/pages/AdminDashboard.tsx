import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getDailyAppointments, updateAppointment } from '../services/api';
import { useTranslation } from 'react-i18next';
import { format, addDays, parseISO } from 'date-fns';
import { toast } from 'sonner';
import ConfirmDialog from '../components/ConfirmDialog';
import AdminAppointmentSkeleton from '../components/skeletons/AdminAppointmentSkeleton';

interface Appointment {
  _id: string;
  patient: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  date: string;
  timeSlot: string;
  reason: string;
  status: string;
  dentistNotes?: string;
}

const CheckIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const XIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const SearchIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
);

function buildDateStrip(anchorDate: Date): Array<{ label: string; short: string; iso: string; n: number }> {
  return Array.from({ length: 5 }, (_, i) => {
    const d = addDays(anchorDate, i - 2);
    return {
      label: format(d, 'EEE'),
      short: format(d, 'EEE').toUpperCase(),
      iso: format(d, 'yyyy-MM-dd'),
      n: d.getDate(),
    };
  });
}

const AdminDashboard: React.FC = () => {
  const { t, i18n } = useTranslation();
  const today = useMemo(() => new Date(), []);
  const [selectedDate, setSelectedDate] = useState(format(today, 'yyyy-MM-dd'));
  const [stripAnchor, setStripAnchor] = useState(today);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return appointments;
    return appointments.filter(a => {
      const name = `${a.patient.firstName} ${a.patient.lastName}`.toLowerCase();
      return name.includes(q) || a.patient.email.toLowerCase().includes(q) || a.patient.phone.toLowerCase().includes(q) || a.reason.toLowerCase().includes(q);
    });
  }, [appointments, searchQuery]);

  const stats = useMemo(() => ({
    scheduled: appointments.filter(a => a.status === 'scheduled').length,
    completed: appointments.filter(a => a.status === 'completed').length,
    cancelled: appointments.filter(a => a.status === 'cancelled').length,
  }), [appointments]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getDailyAppointments(selectedDate);
      setAppointments(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const formatDisplayDate = (dateStr: string) => {
    try {
      return parseISO(dateStr).toLocaleDateString(i18n.language === 'bg' ? 'bg-BG' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    } catch { return dateStr; }
  };

  const handleStatusUpdate = useCallback(async (id: string, newStatus: string) => {
    try {
      setUpdatingId(id);
      await updateAppointment(id, { status: newStatus });
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status: newStatus } : a));
      toast.success(newStatus === 'completed' ? t('admin.completedSuccess') : t('admin.cancelledSuccess'));
    } catch (err) {
      console.error(err);
      toast.error(t('admin.updateError'));
    } finally {
      setUpdatingId(null);
    }
  }, [t]);

  const handleCancelClick = useCallback((id: string) => { setAppointmentToCancel(id); setCancelDialogOpen(true); }, []);
  const handleConfirmCancel = useCallback(async () => {
    if (appointmentToCancel) {
      await handleStatusUpdate(appointmentToCancel, 'cancelled');
      setCancelDialogOpen(false);
      setAppointmentToCancel(null);
    }
  }, [appointmentToCancel, handleStatusUpdate]);

  const strip = useMemo(() => buildDateStrip(stripAnchor), [stripAnchor]);

  const statusBarColor = (status: string) => {
    if (status === 'completed') return 'var(--vd-green)';
    if (status === 'cancelled') return 'var(--vd-red)';
    return 'var(--vd-teal)';
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--vd-bg)', paddingTop: 52, display: 'flex', flexDirection: 'column' }}>

      {/* Date strip */}
      <div style={{ background: 'var(--vd-surface)', borderBottom: '1px solid var(--vd-border)', padding: '10px 16px', display: 'flex', gap: 7, alignItems: 'center' }}>
        <button onClick={() => setStripAnchor(d => addDays(d, -5))}
          style={{ background: 'none', border: 'none', color: 'var(--vd-text3)', cursor: 'pointer', padding: '4px 6px', flexShrink: 0, fontSize: 16 }}>‹</button>
        {strip.map((d) => (
          <div key={d.iso} onClick={() => setSelectedDate(d.iso)}
            style={{
              flex: 1, height: 54, border: `1.5px solid ${d.iso === selectedDate ? 'var(--vd-teal)' : 'var(--vd-border)'}`,
              borderRadius: 7, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2,
              cursor: 'pointer', background: d.iso === selectedDate ? 'var(--vd-teal-bg)' : 'transparent',
              transition: 'all .15s', maxWidth: 80,
            }}>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 8, color: d.iso === selectedDate ? 'var(--vd-teal)' : 'var(--vd-text3)', textTransform: 'uppercase', letterSpacing: '1px' }}>{d.short}</span>
            <span style={{ fontSize: 17, fontWeight: 700, color: d.iso === selectedDate ? 'var(--vd-teal)' : 'var(--vd-text2)', lineHeight: 1 }}>{d.n}</span>
            <div style={{ width: 4, height: 4, borderRadius: '50%', background: d.iso === selectedDate ? 'var(--vd-teal)' : 'transparent' }} />
          </div>
        ))}
        <button onClick={() => setStripAnchor(d => addDays(d, 5))}
          style={{ background: 'none', border: 'none', color: 'var(--vd-text3)', cursor: 'pointer', padding: '4px 6px', flexShrink: 0, fontSize: 16 }}>›</button>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--vd-border)', flexShrink: 0 }}>
        {[
          { n: stats.scheduled, label: t('admin.scheduled', 'Scheduled'), color: 'var(--vd-teal)' },
          { n: stats.completed, label: t('admin.completed', 'Completed'), color: 'var(--vd-green)' },
          { n: stats.cancelled, label: t('admin.cancelled', 'Cancelled'), color: 'var(--vd-red)' },
        ].map(({ n, label, color }, i) => (
          <div key={i} style={{ flex: 1, padding: '10px 0', textAlign: 'center', borderRight: i < 2 ? '1px solid var(--vd-border-dim)' : 'none' }}>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 22, fontWeight: 700, color, lineHeight: 1 }}>{n}</div>
            <div style={{ fontSize: 10, color: 'var(--vd-text3)', marginTop: 3 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--vd-border-dim)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--vd-surface2)', border: '1px solid var(--vd-border)', borderRadius: 7, padding: '8px 12px' }}>
          <span style={{ color: 'var(--vd-text3)', display: 'flex', flexShrink: 0 }}><SearchIcon /></span>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('admin.searchAppointments')}
            style={{ background: 'none', border: 'none', outline: 'none', fontSize: 13, color: 'var(--vd-text)', flex: 1, fontFamily: "'DM Sans', sans-serif" }}
          />
        </div>
        {searchQuery && (
          <p style={{ marginTop: 6, fontSize: 11, color: 'var(--vd-text3)' }}>
            {t('admin.searchResults', { count: filteredAppointments.length })}
          </p>
        )}
      </div>

      {/* Date label */}
      <div style={{ padding: '12px 16px 6px', flexShrink: 0 }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: 'var(--vd-text3)', textTransform: 'uppercase', letterSpacing: '1px' }}>
          {formatDisplayDate(selectedDate)}
        </span>
      </div>

      {/* Timeline */}
      <div style={{ flex: 1 }}>
        {loading ? (
          <>
            {[1, 2, 3].map(i => <AdminAppointmentSkeleton key={i} />)}
          </>
        ) : filteredAppointments.length === 0 ? (
          <div style={{ padding: '40px 16px', textAlign: 'center' }}>
            <p style={{ color: 'var(--vd-text2)', marginBottom: 6 }}>{t('admin.noAppointmentsForDate')}</p>
            <p style={{ color: 'var(--vd-text3)', fontSize: 13 }}>{t('admin.noAppointmentsDescription')}</p>
          </div>
        ) : (
          filteredAppointments.map((apt, i) => {
            const isDone = apt.status === 'completed';
            const isCancelled = apt.status === 'cancelled';
            const barColor = statusBarColor(apt.status);
            return (
              <div key={apt._id} style={{ display: 'flex', alignItems: 'stretch', borderBottom: '1px solid var(--vd-border-dim)', opacity: isCancelled ? 0.45 : 1 }}>
                {/* Time */}
                <div style={{ width: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Mono', monospace", fontSize: 11, color: 'var(--vd-teal)', flexShrink: 0, borderRight: '1px solid var(--vd-border-dim)', padding: '12px 0' }}>
                  {apt.timeSlot}
                </div>
                {/* Accent bar */}
                <div style={{ width: 2, background: barColor, flexShrink: 0, margin: '10px 10px' }} />
                {/* Content */}
                <div style={{ flex: 1, padding: '10px 0', minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: isDone || isCancelled ? 'var(--vd-text2)' : 'var(--vd-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {apt.patient.firstName} {apt.patient.lastName}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--vd-text3)', marginTop: 2 }}>{apt.reason}</div>
                  {apt.dentistNotes && (
                    <div style={{ fontSize: 11, color: 'var(--vd-amber)', marginTop: 2 }}>{apt.dentistNotes}</div>
                  )}
                  <Link to={`/admin/patient/${apt.patient._id}`} style={{ fontSize: 11, color: 'var(--vd-teal)', textDecoration: 'none', marginTop: 4, display: 'inline-block' }}>
                    {t('admin.viewDetails')} →
                  </Link>
                </div>
                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '0 12px', flexShrink: 0 }}>
                  {apt.status === 'scheduled' && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(apt._id, 'completed')}
                        disabled={updatingId === apt._id}
                        style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(63,185,80,0.1)', border: '1.5px solid rgba(63,185,80,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--vd-green)', outline: 'none' }}
                        aria-label={t('admin.complete')}
                      >
                        <CheckIcon />
                      </button>
                      <button
                        onClick={() => handleCancelClick(apt._id)}
                        disabled={updatingId === apt._id}
                        style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(248,81,73,0.1)', border: '1.5px solid rgba(248,81,73,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--vd-red)', outline: 'none' }}
                        aria-label={t('admin.cancel')}
                      >
                        <XIcon />
                      </button>
                    </>
                  )}
                  {isDone && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 10px', background: 'var(--vd-green-bg)', color: 'var(--vd-green)', border: '1px solid rgba(63,185,80,0.3)', borderRadius: 20, fontSize: 10, fontWeight: 500 }}>
                      Done
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <ConfirmDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        title={t('confirmCancel.title')}
        description={t('confirmCancel.description')}
        confirmLabel={t('confirmCancel.confirm')}
        cancelLabel={t('confirmCancel.cancel')}
        onConfirm={handleConfirmCancel}
        variant="danger"
      />
    </div>
  );
};

export default AdminDashboard;
