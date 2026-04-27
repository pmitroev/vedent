import React from 'react';

const AdminAppointmentSkeleton: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'stretch', borderBottom: '1px solid var(--vd-border-dim)' }}>
    {/* Time column */}
    <div style={{ width: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid var(--vd-border-dim)', padding: '12px 0', flexShrink: 0 }}>
      <div style={{ width: 32, height: 11, borderRadius: 3, background: 'var(--vd-surface2)', animation: 'pulse 1.5s ease-in-out infinite' }} />
    </div>
    {/* Accent bar */}
    <div style={{ width: 2, background: 'var(--vd-surface2)', flexShrink: 0, margin: '10px 10px' }} />
    {/* Content */}
    <div style={{ flex: 1, padding: '10px 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ width: 130, height: 13, borderRadius: 3, background: 'var(--vd-surface2)', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ width: 180, height: 11, borderRadius: 3, background: 'var(--vd-surface2)', animation: 'pulse 1.5s ease-in-out infinite' }} />
    </div>
    {/* Action buttons */}
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '0 12px', flexShrink: 0 }}>
      <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--vd-surface2)', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--vd-surface2)', animation: 'pulse 1.5s ease-in-out infinite' }} />
    </div>
  </div>
);

export default AdminAppointmentSkeleton;
