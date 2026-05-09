import React, { useEffect, useState, useRef, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import EmergencyCard from '../components/EmergencyCard';
import EmergencyModal from '../components/EmergencyModal';
import MapWrapper from '../components/MapWrapper';
import { Activity, Bell, X, AlertCircle, CheckCircle as CheckCircleIcon } from 'lucide-react';

// Custom Toast Component
const Toast = ({ message, type, onClose }) => (
  <div style={{
    background: type === 'error' ? '#fef2f2' : type === 'success' ? '#f0fdf4' : '#fff',
    border: `1px solid ${type === 'error' ? '#fecaca' : type === 'success' ? '#bbf7d0' : '#e2e8f0'}`,
    padding: '1rem',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    minWidth: '300px',
    animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
    pointerEvents: 'auto',
  }}>
    {type === 'error' && <AlertCircle size={20} color="#dc2626" />}
    {type === 'success' && <CheckCircleIcon size={20} color="#16a34a" />}
    <div style={{ flex: 1, fontSize: '0.9rem', color: '#0f172a', fontWeight: 500 }}>{message}</div>
    <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', color: '#64748b' }}>
      <X size={16} />
    </button>
  </div>
);

const Dashboard = () => {
  const [emergencies, setEmergencies] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [isPulsing, setIsPulsing] = useState(false);
  const [modalEmergency, setModalEmergency] = useState(null);
  const [toasts, setToasts] = useState([]);
  const pulseTimerRef = useRef(null);
  const audioRef = useRef(null);

  // Request browser notification permission on load
  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }, []);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  // Lazy-init audio to avoid issues before user interaction
  const getAudio = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
      audioRef.current.volume = 0.4;
    }
    return audioRef.current;
  };

  const triggerPulse = useCallback(() => {
    setIsPulsing(true);
    getAudio().play().catch(() => {}); // Silently fail if browser blocks autoplay
    clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = setTimeout(() => setIsPulsing(false), 8000);
  }, []);

  useEffect(() => {
    const subscription = supabase.on('emergency_updates', (payload) => {
      if (!payload) return;

      if (payload.eventType === 'INITIAL' || payload.eventType === 'UPDATE') {
        const data = payload.data || [];
        setEmergencies(data);
        // Keep the modal data fresh (live ETA updates)
        setModalEmergency(prev =>
          prev ? data.find(e => e.id === prev.id) ?? null : null
        );
      } else if (payload.eventType === 'INSERT') {
        const data = payload.data || [];
        setEmergencies(data);
        
        const isRed = payload.new?.severity === 'red';
        const patientName = payload.new?.patient?.name || 'Unknown Patient';
        
        if (isRed) {
          triggerPulse();
          addToast(`CRITICAL: New emergency for ${patientName}`, 'error');
        } else {
          addToast(`Priority Alert: New emergency for ${patientName}`, 'info');
        }

        // Native Browser Notification
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(isRed ? '🚨 CRITICAL EMERGENCY' : '⚠️ PRIORITY ALERT', {
            body: `${patientName} needs immediate medical attention.`,
            icon: '/vite.svg'
          });
        }
      }
    }).subscribe();

    return () => {
      subscription.unsubscribe();
      clearTimeout(pulseTimerRef.current);
    };
  }, [triggerPulse]);

  const handleAcknowledge = useCallback(async (id, newStatus = 'acknowledged') => {
    await supabase.updateStatus(id, newStatus);
    if (newStatus !== 'acknowledged') {
      setIsPulsing(false);
      addToast('Ambulance successfully dispatched! 🚑', 'success');
    } else {
      addToast('Emergency acknowledged. Prepare for arrival.', 'success');
    }
  }, [addToast]);

  const handleViewDetails = useCallback((em) => {
    setModalEmergency(em);
  }, []);

  return (
    <div className={`dashboard-layout ${isPulsing ? 'dashboard-pulse-active' : ''}`}>

      {/* LEFT SIDEBAR — 30% */}
      <div className="dashboard-sidebar">
        <div className="dashboard-header">
          <div className="header-title">
            <Activity color="var(--accent-primary)" size={20} />
            LifeLink Dashboard
          </div>
          <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => {
            if ('Notification' in window) {
              Notification.requestPermission().then(perm => {
                if(perm === 'granted') addToast('Browser notifications enabled!', 'success');
              });
            }
          }}>
            <Bell
              size={18}
              color={isPulsing ? 'var(--status-red)' : 'var(--text-muted)'}
              style={{ transition: 'color 0.3s ease' }}
            />
            {isPulsing && (
              <div style={{ position: 'absolute', top: '-2px', right: '-2px', width: '8px', height: '8px', background: 'var(--status-red)', borderRadius: '50%' }}></div>
            )}
          </div>
        </div>

        <div className="emergency-list">
          {emergencies.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 1rem', fontSize: '0.9rem' }}>
              Loading emergencies…
            </div>
          )}
          {emergencies.map(em => (
            <EmergencyCard
              key={em.id}
              emergency={em}
              isActive={activeId === em.id}
              onClick={() => setActiveId(id => id === em.id ? null : em.id)}
              onAcknowledge={handleAcknowledge}
              onViewDetails={handleViewDetails}
            />
          ))}
        </div>
      </div>

      {/* RIGHT MAIN MAP — 70% */}
      <div className="dashboard-main">
        <MapWrapper emergencies={emergencies} activeEmergencyId={activeId} />
      </div>

      {/* DETAIL MODAL */}
      {modalEmergency && (
        <EmergencyModal
          emergency={modalEmergency}
          onClose={() => setModalEmergency(null)}
          onAcknowledge={handleAcknowledge}
        />
      )}

      {/* TOAST NOTIFICATION CONTAINER */}
      <div style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        pointerEvents: 'none',
      }}>
        {toasts.map(t => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => setToasts(prev => prev.filter(x => x.id !== t.id))} />
        ))}
      </div>
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
