import React from 'react';
import { X, Users, MapPin, Clock, AlertTriangle, Heart, Activity, Info, Phone } from 'lucide-react';

const EmergencyModal = ({ emergency, onClose, onAcknowledge }) => {
  if (!emergency) return null;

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
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>

        {/* Modal Header */}
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <div className={`badge ${isRed ? 'badge-red' : 'badge-yellow'}`}>
                {isRed ? <AlertTriangle size={12} /> : <Info size={12} />}
                {isRed ? 'Critical Alert' : 'Priority Alert'}
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <Clock size={12} style={{ display: 'inline', marginRight: '4px' }} />
                {new Date(emergency.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 600, color: 'white' }}>
              {emergency.patient?.name}
            </h2>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              <MapPin size={14} style={{ display: 'inline', marginRight: '4px' }} />
              Emergency Response Case #{emergency.id}
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        {/* ETA Bar */}
        <div style={{ padding: '1rem 2rem', borderBottom: '1px solid var(--border-subtle)', background: 'rgba(0,0,0,0.15)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <span>Live ETA Progress</span>
            <strong style={{ color: 'white', fontSize: '1rem' }}>{formatETA(emergency.eta_seconds)}</strong>
          </div>
          <div className="progress-track-horizontal">
            <div className="progress-fill-horizontal" style={{ width: `${progressPercent}%`, backgroundColor: isRed ? 'var(--status-red)' : 'var(--status-yellow)' }}></div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="modal-body">

          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Patient Profile */}
            <div className="data-block">
              <div className="data-block-title">
                <Heart size={14} style={{ display: 'inline', marginRight: '6px' }} />
                Patient Profile
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Full Name</span>
                  <strong style={{ color: 'white', fontSize: '0.9rem' }}>{emergency.patient?.name}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Age</span>
                  <strong style={{ color: 'white', fontSize: '0.9rem' }}>{emergency.patient?.age}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Blood Group</span>
                  <div style={{ background: 'rgba(239,68,68,0.15)', color: 'var(--status-red)', padding: '2px 10px', borderRadius: '4px', fontWeight: 700, border: '1px solid rgba(239,68,68,0.3)', fontSize: '0.9rem' }}>
                    {emergency.patient?.blood_group}
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Medical History</span>
                  <strong style={{ color: 'white', fontSize: '0.9rem' }}>{emergency.patient?.medical_history}</strong>
                </div>
              </div>
            </div>

            {/* Responders */}
            <div className="data-block">
              <div className="data-block-title">
                <Users size={14} style={{ display: 'inline', marginRight: '6px' }} />
                Nearby Responders
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '0.25rem' }}>
                {emergency.responders?.length || 0}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Verified responders within 3km of incident
              </div>
            </div>

            {/* Emergency Contact */}
            {emergency.patient?.emergency_contact_phone && (
              <div style={{
                background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
                border: '1px solid #86efac',
                borderRadius: '10px',
                padding: '1.25rem',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '1rem' }}>
                  <Phone size={14} color="#15803d" />
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Emergency Contact</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#14532d', marginBottom: '0.2rem' }}>
                      {emergency.patient?.emergency_contact_name || 'Companion / Family'}
                    </div>
                    <div style={{ fontSize: '1rem', color: '#166534', fontWeight: 500 }}>
                      {emergency.patient?.emergency_contact_phone}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#4ade80', marginTop: '0.3rem' }}>
                      Tap to notify them of the emergency
                    </div>
                  </div>
                  <a
                    href={`tel:${emergency.patient?.emergency_contact_phone}`}
                    style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                      padding: '0.75rem 1rem',
                      borderRadius: '12px',
                      background: '#16a34a',
                      color: 'white',
                      textDecoration: 'none',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      boxShadow: '0 4px 14px rgba(22,163,74,0.45)',
                      flexShrink: 0,
                      transition: 'transform 0.15s ease',
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <Phone size={22} fill="white" />
                    CALL NOW
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* AI Summary */}
            <div className="data-block">
              <div className="data-block-title">
                <Activity size={14} style={{ display: 'inline', marginRight: '6px' }} />
                Gemini AI Analysis
              </div>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                {emergency.ai_summary}
              </p>
            </div>

            {/* Incident Photos */}
            {emergency.photos?.length > 0 && (
              <div className="data-block">
                <div className="data-block-title">Incident Photos</div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  {emergency.photos.map((url, i) => (
                    <div key={i} style={{ flex: 1, height: '140px', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                      <img src={url} alt="Incident" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div style={{ padding: '1.5rem 2rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
          {emergency.status === 'pending' && (
            <button
              className="btn btn-primary"
              onClick={() => { onAcknowledge(emergency.id); onClose(); }}
            >
              Acknowledge & Prepare
            </button>
          )}
          {emergency.status === 'acknowledged' && (
            <button
              className="btn btn-primary"
              style={{ backgroundColor: 'var(--status-red)' }}
              onClick={() => { onAcknowledge(emergency.id, 'dispatching'); onClose(); }}
            >
              🚑 Dispatch Ambulance
            </button>
          )}
          {emergency.status === 'dispatching' && (
            <button className="btn btn-secondary" disabled>✓ Ambulance Dispatched</button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmergencyModal;
