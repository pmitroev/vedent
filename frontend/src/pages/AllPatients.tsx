import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getAllPatients } from '../services/api';
import { Users } from 'lucide-react';
import EmptyState from '../components/EmptyState';

interface Patient {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

const getInitials = (first: string, last: string) =>
  `${first[0] ?? ''}${last[0] ?? ''}`.toUpperCase();

const SearchIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const RowSkeleton = () => (
  <div
    className="animate-pulse flex items-center gap-2.5 px-3.5 py-3 border-b"
    style={{ borderColor: 'var(--vd-border-dim)' }}
  >
    <div className="w-8 h-8 rounded-full flex-shrink-0" style={{ background: 'var(--vd-surface2)' }} />
    <div className="flex-1 space-y-1.5">
      <div className="h-3 rounded w-32" style={{ background: 'var(--vd-surface2)' }} />
      <div className="h-2.5 rounded w-48" style={{ background: 'var(--vd-surface2)' }} />
    </div>
    <div className="h-2.5 rounded w-28" style={{ background: 'var(--vd-surface2)' }} />
  </div>
);

const AllPatients: React.FC = () => {
  const { t } = useTranslation();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => {
      const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
      return fullName.includes(q) || p.email.toLowerCase().includes(q) || p.phone.toLowerCase().includes(q);
    });
  }, [patients, search]);

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAllPatients();
      setPatients(data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  return (
    <div
      className="flex flex-col min-h-screen"
      style={{ background: 'var(--vd-bg)', paddingTop: 52 }}
    >
      {/* Header bar */}
      <div
        className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
        style={{ background: 'var(--vd-surface)', borderBottom: '1px solid var(--vd-border)' }}
      >
        <div className="flex-1">
          <div className="text-sm font-bold leading-none" style={{ color: 'var(--vd-text)' }}>
            {t('admin.allPatients')}
          </div>
          <div
            className="text-[11px] mt-0.5"
            style={{ fontFamily: "'DM Mono', monospace", color: 'var(--vd-text3)' }}
          >
            {patients.length} {t('admin.registered', 'registered')}
          </div>
        </div>

        {/* Stats chips */}
        <div className="flex gap-1.5">
          {([
            [String(patients.length), t('admin.total', 'total'), 'var(--vd-text2)'],
            [String(filteredPatients.length), t('admin.active', 'active'), 'var(--vd-teal)'],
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

      {/* Search */}
      <div
        className="px-3.5 py-2.5 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--vd-border-dim)', background: 'var(--vd-bg)' }}
      >
        <div
          className="flex items-center gap-2 rounded-lg px-3 py-2"
          style={{ background: 'var(--vd-surface2)', border: '1px solid var(--vd-border)' }}
        >
          <span className="flex flex-shrink-0" style={{ color: 'var(--vd-text3)' }}>
            <SearchIcon />
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('admin.searchPatients')}
            style={{
              background: 'none',
              border: 'none',
              outline: 'none',
              fontSize: 13,
              color: 'var(--vd-text)',
              flex: 1,
              fontFamily: "'DM Sans', sans-serif",
            }}
          />
        </div>
      </div>

      {/* Column headers */}
      <div
        className="grid px-3.5 py-1.5 flex-shrink-0"
        style={{
          gridTemplateColumns: '1fr 160px 52px',
          background: 'var(--vd-surface)',
          borderBottom: '1px solid var(--vd-border)',
        }}
      >
        {[t('patientDetails.name', 'Patient'), t('patientDetails.phone', 'Contact'), ''].map((h, i) => (
          <div
            key={i}
            className="text-[10px] uppercase tracking-wider"
            style={{ fontFamily: "'DM Mono', monospace", color: 'var(--vd-text3)' }}
          >
            {h}
          </div>
        ))}
      </div>

      {/* Rows */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <RowSkeleton key={i} />)
        ) : filteredPatients.length > 0 ? (
          filteredPatients.map((patient) => {
            const hovered = hoveredId === patient._id;
            return (
              <Link
                key={patient._id}
                to={`/admin/patient/${patient._id}`}
                onMouseEnter={() => setHoveredId(patient._id)}
                onMouseLeave={() => setHoveredId(null)}
                className="grid px-3.5 py-2.5 items-center no-underline"
                style={{
                  gridTemplateColumns: '1fr 160px 52px',
                  borderBottom: '1px solid var(--vd-border-dim)',
                  background: hovered ? 'var(--vd-surface)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 0.1s',
                }}
              >
                {/* Avatar + name */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                    style={{
                      fontFamily: "'DM Mono', monospace",
                      background: 'var(--vd-teal-bg)',
                      border: '1.5px solid var(--vd-teal-bdr)',
                      color: 'var(--vd-teal)',
                    }}
                  >
                    {getInitials(patient.firstName, patient.lastName)}
                  </div>
                  <div className="min-w-0">
                    <div
                      className="text-[13px] font-semibold truncate"
                      style={{ color: 'var(--vd-text)' }}
                    >
                      {patient.firstName} {patient.lastName}
                    </div>
                    <div
                      className="text-[11px] truncate mt-0.5"
                      style={{ color: 'var(--vd-text3)' }}
                    >
                      {patient.email}
                    </div>
                  </div>
                </div>

                {/* Phone */}
                <div className="min-w-0">
                  <div
                    className="text-[11px] truncate"
                    style={{ fontFamily: "'DM Mono', monospace", color: 'var(--vd-text3)' }}
                  >
                    {patient.phone}
                  </div>
                </div>

                {/* Action */}
                <div className="flex justify-end">
                  <span
                    className="text-[11px]"
                    style={{
                      fontFamily: "'DM Mono', monospace",
                      color: hovered ? 'var(--vd-teal)' : 'var(--vd-text3)',
                      transition: 'color 0.1s',
                    }}
                  >
                    {t('admin.view')} →
                  </span>
                </div>
              </Link>
            );
          })
        ) : (
          <div className="py-16">
            <EmptyState
              icon={Users}
              title={t('admin.noPatientsFound')}
              description={t('admin.noPatientsDescription')}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AllPatients;
