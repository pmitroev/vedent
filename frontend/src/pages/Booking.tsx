import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getAvailableSlots, bookAppointment } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { format, parseISO } from 'date-fns';
import { toast } from 'sonner';
import DatePicker from '../components/DatePicker';

const ArrowLeft = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

const CheckIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

function getDisplaySlots(dateStr: string): string[] {
  const day = parseISO(dateStr).getDay();
  let start: string, end: string;
  if (day === 1 || day === 5) { start = '08:00'; end = '13:00'; }
  else if (day >= 2 && day <= 4) { start = '13:30'; end = '18:30'; }
  else return [];
  const slots: string[] = [];
  let [h, m] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  while (h < eh || (h === eh && m <= em)) {
    slots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
    m += 30;
    if (m >= 60) { m -= 60; h++; }
  }
  return slots;
}

const Booking: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [reason, setReason] = useState('');

  const selectedDateObj = selectedDate ? parseISO(selectedDate) : undefined;
  const minDate = new Date();
  minDate.setHours(0, 0, 0, 0);

  const fetchAvailableSlots = useCallback(async () => {
    if (!selectedDate) return;
    try {
      setLoading(true);
      const slots = await getAvailableSlots(selectedDate);
      setAvailableSlots(slots);
      setSelectedSlot('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => { if (selectedDate) fetchAvailableSlots(); }, [selectedDate, fetchAvailableSlots]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedSlot || !user) {
      toast.error(t('booking.selectDateAndTime'));
      return;
    }
    try {
      setLoading(true);
      await bookAppointment({ patientId: user.id, date: selectedDate, timeSlot: selectedSlot, reason });
      setSuccess(true);
      setReason(''); setSelectedDate(''); setSelectedSlot(''); setAvailableSlots([]);
    } catch (err) {
      console.error(err);
      toast.error(t('booking.bookingError'));
    } finally {
      setLoading(false);
    }
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const d = parseISO(dateStr);
      return format(d, 'EEE dd MMM yyyy');
    } catch { return dateStr; }
  };

  if (success) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--vd-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 52 }}>
        <div style={{ width: '100%', maxWidth: 400, margin: '0 16px', background: 'var(--vd-surface)', border: '1px solid var(--vd-border)', borderRadius: 12, padding: 32 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--vd-green-bg)', border: '2px solid var(--vd-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: 'var(--vd-green)' }}>
              <CheckIcon />
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--vd-text)', marginBottom: 10 }}>{t('booking.successTitle')}</h2>
            <p style={{ color: 'var(--vd-text2)', fontSize: 14, marginBottom: 24 }}>{t('booking.successMessage')}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Link to="/profile" style={{ display: 'block', padding: '11px', background: 'var(--vd-teal)', color: '#fff', borderRadius: 7, fontWeight: 600, textDecoration: 'none', fontSize: 14, textAlign: 'center' }}>
                {t('booking.viewMyAppointments')}
              </Link>
              <Link to="/" style={{ display: 'block', padding: '11px', background: 'var(--vd-surface2)', color: 'var(--vd-text2)', border: '1px solid var(--vd-border)', borderRadius: 7, fontWeight: 500, textDecoration: 'none', fontSize: 14, textAlign: 'center' }}>
                {t('booking.backToHome')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--vd-bg)', paddingTop: 52 }}>
      <div style={{ maxWidth: 500, margin: '0 auto', padding: '20px 20px 48px' }}>

        <button onClick={() => window.history.back()}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--vd-teal)', fontSize: 13, cursor: 'pointer', padding: 0, marginBottom: 20 }}>
          <ArrowLeft /> {t('booking.backToHome')}
        </button>

        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: 'var(--vd-teal)', letterSpacing: '2.5px', textTransform: 'uppercase', marginBottom: 8 }}>
          {t('booking.title')}
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--vd-text)', letterSpacing: '-0.4px', marginBottom: 24 }}>
          {t('booking.subtitle')}
        </h1>

        <form onSubmit={handleSubmit}>
          {/* Date picker */}
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--vd-text2)', marginBottom: 8 }}>
              {t('booking.selectDate')}
            </label>
            <DatePicker
              value={selectedDateObj}
              onChange={(date) => { if (!date) return; setSelectedDate(format(date, 'yyyy-MM-dd')); }}
              minDate={minDate}
              placeholder={t('booking.selectDate')}
              className="bg-gray-700"
            />
          </div>

          {/* Time grid */}
          {selectedDate && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: 'var(--vd-text2)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 10 }}>
                {formatDisplayDate(selectedDate)} — {t('booking.availableTimeSlots')}
              </div>
              {loading ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 7 }}>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} style={{ height: 38, borderRadius: 6, background: 'var(--vd-surface2)', animation: 'pulse 1.5s infinite' }} />
                  ))}
                </div>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 7 }}>
                    {getDisplaySlots(selectedDate).map((slot) => {
                      const avail = availableSlots.includes(slot);
                      const sel = slot === selectedSlot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => avail && setSelectedSlot(slot)}
                          style={{
                            padding: '9px 0',
                            textAlign: 'center',
                            borderRadius: 6,
                            fontSize: 12,
                            fontWeight: 500,
                            fontFamily: "'DM Mono', monospace",
                            border: sel
                              ? '1.5px solid var(--vd-teal)'
                              : avail
                              ? '1px solid var(--vd-border)'
                              : '1px dashed var(--vd-border-dim)',
                            background: sel ? 'var(--vd-teal-bg)' : 'transparent',
                            color: sel ? 'var(--vd-teal)' : avail ? 'var(--vd-text2)' : 'var(--vd-text3)',
                            cursor: avail ? 'pointer' : 'default',
                            textDecoration: !avail ? 'line-through' : 'none',
                            transition: 'all .12s',
                            outline: 'none',
                          }}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--vd-text3)' }}>
                      <span style={{ width: 10, height: 10, borderRadius: 3, background: 'var(--vd-teal-bg)', border: '1.5px solid var(--vd-teal)', display: 'inline-block' }} />
                      {t('booking.selected')}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--vd-text3)' }}>
                      <span style={{ width: 10, height: 10, borderRadius: 3, border: '1px dashed var(--vd-border)', display: 'inline-block' }} />
                      {t('booking.booked')}
                    </span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Reason */}
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--vd-text2)', marginBottom: 8 }}>
              {t('booking.reasonForVisit')}
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t('booking.reasonPlaceholder')}
              required
              style={{ width: '100%', background: 'var(--vd-surface2)', border: '1px solid var(--vd-border)', borderRadius: 7, padding: '10px 12px', fontSize: 13, color: 'var(--vd-text)', resize: 'none', height: 80, outline: 'none', lineHeight: 1.5, boxSizing: 'border-box' }}
            />
          </div>

          {/* Summary */}
          {selectedDate && selectedSlot && (
            <div style={{ background: 'var(--vd-surface)', border: '1px solid var(--vd-border)', borderRadius: 8, padding: '13px 16px', marginBottom: 16 }}>
              {[
                [t('booking.date'), formatDisplayDate(selectedDate), 'var(--vd-text)', false],
                [t('booking.time'), selectedSlot, 'var(--vd-teal)', true],
              ].map(([label, value, color, mono]) => (
                <div key={String(label)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
                  <span style={{ fontSize: 13, color: 'var(--vd-text2)' }}>{label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: String(color), fontFamily: mono ? "'DM Mono', monospace" : 'inherit' }}>{value}</span>
                </div>
              ))}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !selectedDate || !selectedSlot}
            style={{
              width: '100%',
              background: loading || !selectedDate || !selectedSlot ? 'var(--vd-surface2)' : 'var(--vd-teal)',
              color: loading || !selectedDate || !selectedSlot ? 'var(--vd-text3)' : '#fff',
              border: 'none',
              borderRadius: 7,
              padding: '13px',
              fontSize: 14,
              fontWeight: 600,
              cursor: loading || !selectedDate || !selectedSlot ? 'not-allowed' : 'pointer',
              transition: 'background .15s',
            }}
          >
            {loading ? t('booking.booking') : t('booking.bookAppointment')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Booking;
