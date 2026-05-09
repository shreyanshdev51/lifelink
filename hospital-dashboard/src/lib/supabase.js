// src/lib/supabase.js
// Robust mock Supabase client for local development

const generateResponders = (centerLat, centerLng, count) => {
  return Array.from({ length: count }).map(() => ({
    id: `resp-${Math.random().toString(36).substr(2, 9)}`,
    lat: centerLat + (Math.random() - 0.5) * 0.04,
    lng: centerLng + (Math.random() - 0.5) * 0.04,
    type: Math.random() > 0.5 ? 'doctor' : 'volunteer'
  }));
};

const buildEmergencies = () => [
  {
    id: '1',
    status: 'pending',
    severity: 'red',
    location: { lat: 28.6139, lng: 77.2090 },
    ai_summary: 'Severe road accident. Victim unconscious, heavy bleeding from head. Requires immediate trauma care.',
    patient: {
      name: 'Rohan Sharma',
      age: 28,
      blood_group: 'O+',
      medical_history: 'None reported'
    },
    responders: generateResponders(28.6139, 77.2090, 4),
    photos: ['/@fs/C:/Users/Shreyansh%20patel/.gemini/antigravity/brain/96c58780-05cc-4c97-8b36-7ac3f315d522/accident_severe_1778243150675.png'],
    created_at: new Date().toISOString(),
    eta_seconds: 300,
    initial_distance_m: 5000,
  },
  {
    id: '2',
    status: 'acknowledged',
    severity: 'yellow',
    location: { lat: 28.5355, lng: 77.3910 },
    ai_summary: 'Minor collision. Driver is conscious but reports neck pain. Suspected whiplash.',
    patient: {
      name: 'Aarti Desai',
      age: 42,
      blood_group: 'A-',
      medical_history: 'Hypertension'
    },
    responders: generateResponders(28.5355, 77.3910, 2),
    photos: ['/@fs/C:/Users/Shreyansh%20patel/.gemini/antigravity/brain/96c58780-05cc-4c97-8b36-7ac3f315d522/accident_minor_1778243173707.png'],
    created_at: new Date(Date.now() - 900000).toISOString(),
    eta_seconds: 720,
    initial_distance_m: 12000,
  }
];

class MockSupabase {
  constructor() {
    this.listeners = [];
    this.data = buildEmergencies(); // Fresh ETAs every time
    this._intervalId = null;
    this._timeoutId = null;
  }

  on(event, callback) {
    this.listeners.push(callback);
    return this;
  }

  subscribe() {
    // Send initial data after a short delay
    setTimeout(() => {
      this._notify({ eventType: 'INITIAL', data: this.data });
    }, 300);

    // Tick ETA down every second - stable interval
    this._intervalId = setInterval(() => {
      let changed = false;
      this.data = this.data.map(em => {
        if (em.eta_seconds > 0) {
          changed = true;
          return { ...em, eta_seconds: em.eta_seconds - 1 };
        }
        return em;
      });
      if (changed) this._notify({ eventType: 'UPDATE', data: this.data });
    }, 1000);

    // Simulate a new critical emergency arriving after 15 seconds
    this._timeoutId = setTimeout(() => {
      const newEm = {
        id: '3',
        status: 'pending',
        severity: 'red',
        location: { lat: 28.4595, lng: 77.0266 },
        ai_summary: 'Cardiac arrest reported. CPR in progress by verified responder. Patient unresponsive.',
        patient: {
          name: 'Unknown Male',
          age: 'Approx 50s',
          blood_group: 'Unknown',
          medical_history: 'Unknown — check pockets for ID'
        },
        responders: generateResponders(28.4595, 77.0266, 6),
        photos: ['/@fs/C:/Users/Shreyansh%20patel/.gemini/antigravity/brain/96c58780-05cc-4c97-8b36-7ac3f315d522/medical_emergency_1778243190560.png'],
        created_at: new Date().toISOString(),
        eta_seconds: 240,
        initial_distance_m: 4000,
      };
      this.data = [newEm, ...this.data];
      this._notify({ eventType: 'INSERT', new: newEm, data: this.data });
    }, 15000);

    return {
      unsubscribe: () => {
        clearInterval(this._intervalId);
        clearTimeout(this._timeoutId);
        this.listeners = [];
      }
    };
  }

  _notify(payload) {
    // Safely copy listeners before calling to avoid mutation during iteration
    const list = [...this.listeners];
    list.forEach(cb => {
      try { cb(payload); } catch (e) { console.error('Listener error:', e); }
    });
  }

  async updateStatus(id, newStatus) {
    this.data = this.data.map(em => em.id === id ? { ...em, status: newStatus } : em);
    this._notify({ eventType: 'UPDATE', data: this.data });
  }
}

export const supabase = new MockSupabase();
