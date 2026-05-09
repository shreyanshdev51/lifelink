import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Circle, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const defaultCenter = { lat: 28.6139, lng: 77.2090 };

const MapController = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView([center.lat, center.lng], 13, {
        animate: true,
      });
    }
  }, [center?.lat, center?.lng, map]);
  return null;
};

// Memoize marker to prevent re-rendering every second when ETA ticks down,
// which causes Leaflet to crash if a render happens during a zoom animation.
const MemoizedMarker = React.memo(({ em, isActive }) => {
  const color = em.severity === 'red' ? 'var(--status-red)' : em.severity === 'orange' ? 'var(--status-orange)' : 'var(--status-yellow)';
  return (
    <CircleMarker
      center={[em.location.lat, em.location.lng]}
      pathOptions={{
        fillColor: color,
        fillOpacity: 0.8,
        weight: isActive ? 3 : 2,
        color: '#ffffff',
      }}
      radius={isActive ? 12 : 8}
    />
  );
}, (prev, next) => prev.em.id === next.em.id && prev.isActive === next.isActive);

const MemoizedActiveOverlay = React.memo(({ activeEm }) => {
  if (!activeEm) return null;
  return (
    <>
      <Circle 
        center={[activeEm.location.lat, activeEm.location.lng]}
        radius={3000} // 3km in meters
        pathOptions={{ fillColor: 'var(--accent-primary)', fillOpacity: 0.05, color: 'var(--accent-primary)', weight: 1, dashArray: '4 4' }}
      />
      {activeEm.responders?.map(resp => (
        <CircleMarker
          key={resp.id}
          center={[resp.lat, resp.lng]}
          pathOptions={{
            fillColor: '#60a5fa',
            fillOpacity: 1,
            weight: 1,
            color: '#ffffff',
          }}
          radius={4}
        />
      ))}
    </>
  );
}, (prev, next) => prev.activeEm?.id === next.activeEm?.id && prev.activeEm?.location.lat === next.activeEm?.location.lat);

const MapWrapper = ({ emergencies, activeEmergencyId }) => {
  const activeEm = activeEmergencyId ? emergencies.find(e => e.id === activeEmergencyId) : null;
  const center = activeEm ? activeEm.location : defaultCenter;

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <MapContainer 
        center={[center.lat, center.lng]} 
        zoom={12} 
        style={{ width: '100%', height: '100%', background: '#242f3e' }}
        zoomControl={false}
      >
        {/* Dark Matter Premium Tiles by CartoDB */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        
        <MapController center={center} />

        {emergencies.map(em => (
          <MemoizedMarker 
            key={em.id} 
            em={em} 
            isActive={em.id === activeEmergencyId} 
          />
        ))}

        {/* 3km Radius and Responders for Active Emergency */}
        <MemoizedActiveOverlay activeEm={activeEm} />
      </MapContainer>
    </div>
  );
};

export default React.memo(MapWrapper);
