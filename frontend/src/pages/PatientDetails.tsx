import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPatientDetails, updateAppointment, addPatientDentistNote } from '../services/api';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import ConfirmDialog from '../components/ConfirmDialog';

interface DentistNote {
  _id?: string;
  text: string;
  createdAt: string;
  createdBy?: string;
}

interface Patient {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dentistNotes?: DentistNote[];
}

interface Appointment {
  _id: string;
  patient: Patient;
  date: string;
  timeSlot: string;
  reason: string;
  status: string;
  dentistNotes?: string;
}

const getInitials = (first: string, last: string) =>
  `${first[0] ?? ''}${last[0] ?? ''}`.toUpperCase();

const ArrowLeftIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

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

const statusStyle = (s: string) => ({
  scheduled: { color: 'var(--vd-teal)',  bg: 'var(--vd-teal-bg)',  border: 'var(--vd-teal-bdr)' },
  completed:  { color: 'var(--vd-green)', bg: 'var(--vd-green-bg)', border: 'rgba(63,185,80,0.27)' },
  cancelled:  { color: 'var(--vd-red)',   bg: 'var(--vd-red-bg)',   border: 'rgba(248,81,73,0.27)' },
} as Record<string, { color: string; bg: string; border: string }>)[s] ?? {
  color: 'var(--vd-text2)', bg: 'var(--vd-surface2)', border: 'var(--vd-border)',
};

type Tab = 'appointments' | 'notes' | 'info';

const PatientDetails: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { patientId } = useParams<{ patientId: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [newDentistNote, setNewDentistNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [editingAppointmentId, setEditingAppointmentId] = useState<string | null>(null);
  const [appointmentDentistNotes, setAppointmentDentistNotes] = useState('');
  const [savingAppointmentNotes, setSavingAppointmentNotes] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('appointments');

  const fetchPatientDetails = useCallback(async () => {
    if (!patientId) return;
    try {
      setLoading(true);
      const data = await getPatientDetails(patientId);
      setPatient(data.patient);
      setAppointments(data.appointments);
    } catch (error) {
      console.error('Error fetching patient details:', error);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchPatientDetails();
  }, [fetchPatientDetails]);

  const handleStatusUpdate = async (appointmentId: string, newStatus: string) => {
    try {
      setUpdatingId(appointmentId);
      await updateAppointment(appointmentId, { status: newStatus });
      setAppointments(appointments.map(apt =>
        apt._id === appointmentId ? { ...apt, status: newStatus } : apt
      ));
    } catch (error) {
      console.error('Error updating appointment:', error);
      toast.error(t('admin.updateError'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCancelClick = (appointmentId: string) => {
    setAppointmentToCancel(appointmentId);
    setCancelDialogOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (appointmentToCancel) {
      await handleStatusUpdate(appointmentToCancel, 'cancelled');
      setCancelDialogOpen(false);
      setAppointmentToCancel(null);
    }
  };

  const handleAddDentistNote = async () => {
    if (!patientId || !newDentistNote.trim()) return;
    try {
      setSavingNote(true);
      const updatedPatient = await addPatientDentistNote(patientId, newDentistNote);
      setPatient(updatedPatient);
      setNewDentistNote('');
    } catch (error) {
      console.error('Error adding dentist note:', error);
    } finally {
      setSavingNote(false);
    }
  };

  const handleStartEditAppointmentNotes = (appointment: Appointment) => {
    setEditingAppointmentId(appointment._id);
    setAppointmentDentistNotes(appointment.dentistNotes || '');
  };

  const handleSaveAppointmentNotes = async (appointmentId: string) => {
    try {
      setSavingAppointmentNotes(true);
      await updateAppointment(appointmentId, { dentistNotes: appointmentDentistNotes });
      setAppointments(appointments.map(apt =>
        apt._id === appointmentId ? { ...apt, dentistNotes: appointmentDentistNotes } : apt
      ));
      setEditingAppointmentId(null);
    } catch (error) {
      console.error('Error saving appointment notes:', error);
    } finally {
      setSavingAppointmentNotes(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(i18n.language === 'bg' ? 'bg-BG' : 'en-US', {
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    });
  };

  const formatNoteDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString(i18n.language === 'bg' ? 'bg-BG' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: 'var(--vd-bg)' }}>
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2" style={{ borderColor: 'var(--vd-teal)' }} />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: 'var(--vd-bg)' }}>
        <div className="text-center">
          <h1 className="text-xl font-bold mb-4" style={{ color: 'var(--vd-text)' }}>
            {t('patientDetails.patientNotFound')}
          </h1>
          <Link to="/admin/patients" style={{ color: 'var(--vd-teal)' }}>
            ← {t('patientDetails.backToAppointments')}
          </Link>
        </div>
      </div>
    );
  }

  const upcomingCount = appointments.filter(a => a.status === 'scheduled').length;
  const tabs: { id: Tab; label: string }[] = [
    { id: 'appointments', label: t('patientDetails.appointmentHistory', 'Appointments') },
    { id: 'notes',        label: t('patientDetails.dentistNotes', 'Dentist Notes') },
    { id: 'info',         label: t('patientDetails.personalInformation', 'Personal Info') },
  ];

  return (
    <div
      className="flex flex-col min-h-screen"
      style={{ background: 'var(--vd-bg)', paddingTop: 52 }}
    >
      {/* Patient header */}
      <div
        className="flex-shrink-0 px-4 pt-3"
        style={{ background: 'var(--vd-surface)', borderBottom: '1px solid var(--vd-border)' }}
      >
        {/* Back link */}
        <Link
          to="/admin/patients"
          className="inline-flex items-center gap-1.5 mb-2.5 no-underline"
          style={{ color: 'var(--vd-teal)', fontSize: 12 }}
        >
          <ArrowLeftIcon /> {t('admin.allPatients', 'All Patients')}
        </Link>

        {/* Patient info row */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold flex-shrink-0"
            style={{
              fontFamily: "'DM Mono', monospace",
              background: 'var(--vd-teal-bg)',
              border: '2px solid var(--vd-teal)',
              color: 'var(--vd-teal)',
            }}
          >
            {getInitials(patient.firstName, patient.lastName)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-base font-bold" style={{ color: 'var(--vd-text)' }}>
              {patient.firstName} {patient.lastName}
            </div>
            <div className="flex gap-2.5 mt-0.5" style={{ fontSize: 11, color: 'var(--vd-text3)' }}>
              <span>{patient.email}</span>
              <span style={{ color: 'var(--vd-teal)' }}>{patient.phone}</span>
            </div>
          </div>
          {/* Stats chips */}
          <div className="flex gap-1.5 flex-shrink-0">
            {([
              [String(appointments.length), t('patientDetails.visits', 'visits'), 'var(--vd-text)'],
              [String(upcomingCount),        t('patientDetails.upcoming', 'upcoming'), 'var(--vd-teal)'],
            ] as [string, string, string][]).map(([n, l, c]) => (
              <div
                key={l}
                className="rounded-md px-2.5 py-1 text-center"
                style={{ background: 'var(--vd-surface2)', border: '1px solid var(--vd-border)' }}
              >
                <div
                  className="text-sm font-bold leading-none"
                  style={{ fontFamily: "'DM Mono', monospace", color: c }}
                >
                  {n}
                </div>
                <div
                  className="text-[9px] uppercase tracking-wider mt-0.5"
                  style={{ color: 'var(--vd-text3)' }}
                >
                  {l}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div
          className="flex mt-3.5"
          style={{ borderBottom: '1px solid var(--vd-border)', marginBottom: -1 }}
        >
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              style={{
                padding: '7px 14px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: 12,
                fontFamily: "'DM Sans', sans-serif",
                fontWeight: activeTab === id ? 600 : 400,
                color: activeTab === id ? 'var(--vd-text)' : 'var(--vd-text3)',
                borderBottom: `2px solid ${activeTab === id ? 'var(--vd-teal)' : 'transparent'}`,
                marginBottom: -1,
                transition: 'all 0.12s',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-3.5">

        {/* ── APPOINTMENTS TAB ── */}
        {activeTab === 'appointments' && (
          <div className="flex flex-col gap-2">
            {appointments.length === 0 && (
              <p
                className="text-center py-8 text-sm"
                style={{ color: 'var(--vd-text3)' }}
              >
                {t('patientDetails.noAppointmentsFound')}
              </p>
            )}
            {appointments.map((a) => {
              const st = statusStyle(a.status);
              const isEditing = editingAppointmentId === a._id;
              const isUpdating = updatingId === a._id;
              return (
                <div
                  key={a._id}
                  className="rounded-lg overflow-hidden"
                  style={{ border: '1px solid var(--vd-border)', background: 'var(--vd-surface)' }}
                >
                  {/* Card row */}
                  <div className="flex items-center gap-2.5 px-3 py-2.5">
                    {/* Status bar */}
                    <div
                      className="self-stretch rounded-sm flex-shrink-0"
                      style={{ width: 3, background: st.color }}
                    />
                    {/* Time */}
                    <div
                      className="text-[11px] flex-shrink-0 w-9"
                      style={{ fontFamily: "'DM Mono', monospace", color: 'var(--vd-teal)' }}
                    >
                      {a.timeSlot}
                    </div>
                    {/* Date + reason */}
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-[12px] font-semibold truncate"
                        style={{ color: 'var(--vd-text)' }}
                      >
                        {formatDate(a.date)}
                      </div>
                      <div className="text-[11px] mt-0.5" style={{ color: 'var(--vd-text2)' }}>
                        {a.reason}
                      </div>
                    </div>
                    {/* Status badge */}
                    <div
                      className="flex-shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium"
                      style={{ background: st.bg, border: `1px solid ${st.border}`, color: st.color }}
                    >
                      {a.status}
                    </div>
                    {/* Action buttons */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => {
                          setEditingAppointmentId(isEditing ? null : a._id);
                          setAppointmentDentistNotes(a.dentistNotes || '');
                        }}
                        className="rounded px-2 py-1 text-[10px] cursor-pointer"
                        style={{
                          background: 'var(--vd-surface2)',
                          border: '1px solid var(--vd-border)',
                          color: isEditing ? 'var(--vd-teal)' : 'var(--vd-text2)',
                        }}
                      >
                        {t('patientDetails.editNotes', 'notes')}
                      </button>
                      {a.status === 'scheduled' && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(a._id, 'completed')}
                            disabled={isUpdating}
                            className="w-6 h-6 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-40"
                            style={{
                              background: 'rgba(63,185,80,0.08)',
                              border: '1.5px solid rgba(63,185,80,0.27)',
                              color: 'var(--vd-green)',
                            }}
                            aria-label={t('admin.complete')}
                          >
                            <CheckIcon />
                          </button>
                          <button
                            onClick={() => handleCancelClick(a._id)}
                            disabled={isUpdating}
                            className="w-6 h-6 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-40"
                            style={{
                              background: 'rgba(248,81,73,0.08)',
                              border: '1.5px solid rgba(248,81,73,0.27)',
                              color: 'var(--vd-red)',
                            }}
                            aria-label={t('admin.cancel')}
                          >
                            <XIcon />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Existing note snippet */}
                  {a.dentistNotes && !isEditing && (
                    <div
                      className="mx-3 mb-2.5 rounded px-2.5 py-1.5"
                      style={{
                        background: 'rgba(210,153,34,0.05)',
                        border: '1px solid rgba(210,153,34,0.16)',
                        marginLeft: 22,
                      }}
                    >
                      <div
                        className="text-[10px] mb-1"
                        style={{ fontFamily: "'DM Mono', monospace", color: 'var(--vd-amber)' }}
                      >
                        {t('patientDetails.dentistNotes', 'Dentist note')}
                      </div>
                      <div className="text-[11px] leading-relaxed" style={{ color: 'var(--vd-text2)' }}>
                        {a.dentistNotes}
                      </div>
                    </div>
                  )}

                  {/* Inline notes editor */}
                  {isEditing && (
                    <div
                      className="mx-3 mb-2.5 rounded-md px-3 py-2"
                      style={{ background: 'var(--vd-surface2)', border: '1px solid var(--vd-border)' }}
                    >
                      <div
                        className="text-[10px] mb-1.5"
                        style={{ fontFamily: "'DM Mono', monospace", color: 'var(--vd-amber)' }}
                      >
                        {t('patientDetails.dentistNotes', 'Dentist note')} ·{' '}
                        <span style={{ color: 'var(--vd-text3)' }}>{t('patientDetails.privateLabel', 'private')}</span>
                      </div>
                      <textarea
                        value={appointmentDentistNotes}
                        onChange={(e) => setAppointmentDentistNotes(e.target.value)}
                        placeholder={t('patientDetails.appointmentDentistNotesPlaceholder', 'Add clinical observations…')}
                        rows={2}
                        style={{
                          width: '100%',
                          background: 'transparent',
                          border: 'none',
                          outline: 'none',
                          fontSize: 12,
                          color: 'var(--vd-text)',
                          lineHeight: 1.55,
                          resize: 'none',
                          fontFamily: "'DM Sans', sans-serif",
                        }}
                      />
                      <div className="flex justify-end gap-1.5 mt-1">
                        <button
                          onClick={() => setEditingAppointmentId(null)}
                          className="rounded px-2.5 py-1 text-[11px] cursor-pointer"
                          style={{
                            background: 'none',
                            border: '1px solid var(--vd-border)',
                            color: 'var(--vd-text3)',
                          }}
                        >
                          {t('common.cancel')}
                        </button>
                        <button
                          onClick={() => handleSaveAppointmentNotes(a._id)}
                          disabled={savingAppointmentNotes}
                          className="rounded px-2.5 py-1 text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                          style={{
                            background: 'var(--vd-teal)',
                            border: 'none',
                            color: '#fff',
                          }}
                        >
                          {savingAppointmentNotes ? '…' : t('common.save')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ── NOTES TAB ── */}
        {activeTab === 'notes' && (
          <div>
            {/* Add new note */}
            <div
              className="rounded-lg p-3 mb-3.5"
              style={{
                border: '1px solid rgba(210,153,34,0.25)',
                background: 'rgba(210,153,34,0.05)',
              }}
            >
              <div
                className="text-[10px] mb-2 flex items-center gap-2"
                style={{ fontFamily: "'DM Mono', monospace", color: 'var(--vd-amber)' }}
              >
                {t('patientDetails.dentistNotes', 'PATIENT NOTES').toUpperCase()}
                <span
                  className="px-1.5 py-0.5 rounded-full text-[9px]"
                  style={{ background: 'rgba(210,153,34,0.12)', border: '1px solid rgba(210,153,34,0.25)', color: 'var(--vd-amber)' }}
                >
                  {t('patientDetails.privateLabel', 'Private')}
                </span>
              </div>
              <textarea
                value={newDentistNote}
                onChange={(e) => setNewDentistNote(e.target.value)}
                placeholder={t('patientDetails.addNotePlaceholder', 'Add clinical note, allergy, or observation…')}
                rows={3}
                style={{
                  width: '100%',
                  background: 'var(--vd-surface2)',
                  border: '1px solid var(--vd-border)',
                  borderRadius: 6,
                  padding: '8px 10px',
                  fontSize: 12,
                  color: 'var(--vd-text)',
                  resize: 'none',
                  outline: 'none',
                  lineHeight: 1.5,
                  fontFamily: "'DM Sans', sans-serif",
                }}
              />
              <div className="flex justify-end mt-2">
                <button
                  onClick={handleAddDentistNote}
                  disabled={savingNote || !newDentistNote.trim()}
                  className="rounded px-4 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-40"
                  style={{ background: 'var(--vd-amber)', border: 'none', color: '#fff' }}
                >
                  {savingNote ? '…' : t('patientDetails.addNote', 'Add Note')}
                </button>
              </div>
            </div>

            {/* Notes list */}
            {patient.dentistNotes && patient.dentistNotes.length > 0 ? (
              <div className="flex flex-col gap-2">
                {[...patient.dentistNotes].reverse().map((note, i) => (
                  <div
                    key={note._id ?? i}
                    className="rounded-lg px-3 py-2.5"
                    style={{ border: '1px solid var(--vd-border)', background: 'var(--vd-surface)' }}
                  >
                    <p className="text-[13px] leading-relaxed m-0" style={{ color: 'var(--vd-text)' }}>
                      {note.text}
                    </p>
                    <p
                      className="text-[10px] mt-1.5 m-0"
                      style={{ fontFamily: "'DM Mono', monospace", color: 'var(--vd-text3)' }}
                    >
                      {formatNoteDate(note.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center py-6 text-sm" style={{ color: 'var(--vd-text3)' }}>
                {t('patientDetails.noDentistNotes')}
              </p>
            )}
          </div>
        )}

        {/* ── INFO TAB ── */}
        {activeTab === 'info' && (
          <div className="flex flex-col gap-2">
            {([
              [t('patientDetails.name', 'Full name'),      `${patient.firstName} ${patient.lastName}`],
              [t('patientDetails.email', 'Email address'),  patient.email],
              [t('patientDetails.phone', 'Phone number'),   patient.phone],
              ['Patient ID',                                `#${patient._id.slice(-6).toUpperCase()}`],
            ] as [string, string][]).map(([label, value]) => (
              <div
                key={label}
                className="rounded-lg px-3.5 py-2.5"
                style={{ background: 'var(--vd-surface)', border: '1px solid var(--vd-border)' }}
              >
                <div
                  className="text-[10px] uppercase tracking-wider mb-0.5"
                  style={{ fontFamily: "'DM Mono', monospace", color: 'var(--vd-text3)' }}
                >
                  {label}
                </div>
                <div className="text-[13px] font-medium" style={{ color: 'var(--vd-text)' }}>
                  {value}
                </div>
              </div>
            ))}
          </div>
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

export default PatientDetails;
