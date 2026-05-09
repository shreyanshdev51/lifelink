import React from 'react';
import { AlertTriangle, Info, ChevronRight, CheckCircle, Phone } from 'lucide-react';

const EmergencyCard = ({ emergency, onAcknowledge, isActive, onClick, onViewDetails }) => {
  const isRed = emergency.severity === 'red';

  const formatETA = (seconds) => {
    if (seconds <= 0) return 'Arriving Now';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  const progressPercent = emergency.eta_seconds > 0
    ? Math.max(0, Math.min(100, ((emergency.initial_distance_m - (emergency.eta_seconds * 16)) / emergency.initial_distance_m) * 100))
    : 100;

  return (
    <div
      className={`emergency-card glass-panel ${isActive ? 'active' : ''}`}
      onClick={onClick}
    >
      {/* Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
        <div className={`badge ${isRed ? 'badge-red' : 'badge-yellow'}`}>
          {isRed ? <AlertTriangle size={12} /> : <Info size={12} />}
          {isRed ? 'Critical Alert' : 'Priority Alert'}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {new Date(emergency.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>

      {/* Patient Name */}
      <div style={{ marginBottom: '0.85rem' }}>
        <div style={{ fontWeight: 600, fontSize: '1rem', color: 'white', marginBottom: '0.15rem' }}>
          {emergency.patient?.name}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Age: {emergency.patient?.age} &nbsp;·&nbsp; Blood: {emergency.patient?.blood_group}
        </div>
      </div>

      {/* ETA */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Live ETA</span>
        <span className="font-mono" style={{ fontWeight: 700, color: 'white', fontSize: '0.95rem' }}>{formatETA(emergency.eta_seconds)}</span>
      </div>
      <div className="progress-track-horizontal" style={{ marginBottom: '1rem' }}>
        <div className="progress-fill-horizontal" style={{ width: `${progressPercent}%`, backgroundColor: isRed ? 'var(--status-red)' : 'var(--status-yellow)' }}></div>
      </div>

      {/* Footer Actions */}
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        {/* Quick Acknowledge */}
        {emergency.status === 'pending' && (
          <button
            className="btn btn-primary"
            style={{ flex: 1, fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}
            onClick={(e) => { e.stopPropagation(); onAcknowledge(emergency.id); }}
          >
            Acknowledge
          </button>
        )}
        {emergency.status === 'acknowledged' && (
          <button
            className="btn btn-primary"
            style={{ flex: 1, fontSize: '0.8rem', padding: '0.4rem 0.75rem', backgroundColor: 'var(--status-red)' }}
            onClick={(e) => { e.stopPropagation(); onAcknowledge(emergency.id, 'dispatching'); }}
          >
            🚑 Dispatch
          </button>
        )}
        {emergency.status === 'dispatching' && (
          <button className="btn btn-secondary" style={{ flex: 1, fontSize: '0.8rem' }} disabled>
            <CheckCircle size={12} /> Dispatched
          </button>
        )}

        {/* View Details Arrow */}
        <button
          className="btn btn-secondary"
          style={{ padding: '0.4rem 0.6rem', color: 'var(--text-secondary)' }}
          title="View Full Patient Details"
          onClick={(e) => { e.stopPropagation(); onViewDetails(emergency); }}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Emergency Contact — Call Companion */}
      {emergency.patient?.emergency_contact_phone && (
        <div style={{
          marginTop: '0.85rem',
          padding: '0.6rem 0.75rem',
          background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
          border: '1px solid #bbf7d0',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
        }}>
          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Emergency Contact</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#14532d' }}>
              {emergency.patient?.emergency_contact_name || 'Companion'}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#166534' }}>{emergency.patient?.emergency_contact_phone}</div>
          </div>
          <a
            href={`tel:${emergency.patient?.emergency_contact_phone}`}
            onClick={(e) => e.stopPropagation()}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '40px', height: '40px', borderRadius: '50%',
              background: '#16a34a', color: 'white', flexShrink: 0,
              boxShadow: '0 2px 8px rgba(22,163,74,0.4)',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              textDecoration: 'none',
            }}
            title={`Call ${emergency.patient?.emergency_contact_name}`}
            onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.1)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(22,163,74,0.55)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(22,163,74,0.4)'; }}
          >
            <Phone size={18} fill="white" />
          </a>
        </div>
      )}
    </div>
  );
};

export default EmergencyCard;
