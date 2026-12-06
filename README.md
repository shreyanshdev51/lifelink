# LifeLink — Intelligent Emergency Response Platform

> **Golden Hour, Powered by AI** — Built for **NMIT Hacks**

**LifeLink** is an AI-powered emergency assistance platform designed to connect accident victims, verified medical responders, and hospitals in real time. Instead of sending only raw GPS coordinates like traditional SOS apps, LifeLink pairs multimodal AI triage (voice + scene photos) with a live **Hospital Dashboard** so medical teams can prepare before the patient arrives.

---

## Key Features

- **Real-Time Hospital Dashboard (`hospital-dashboard/`):** Live feed of incoming emergencies with severity scoring (`Red` / `Orange` / `Yellow`), AI-generated injury summaries, patient details, and incident photos.
- **Interactive Live Map:** Built with **Leaflet** and **React Leaflet** to visualize incident locations, nearby verified responders (doctors and volunteers), and live ETA countdowns.
- **Triage & Preparation Workflow:** Acknowledge incoming emergencies, inspect detailed modal views (`EmergencyModal`), and coordinate hospital readiness during the critical Golden Hour.
- **Simulated Real-Time Stream (Local Demo):** Includes a mock real-time client (`src/lib/supabase.js`) that ticks down ETAs every second and simulates incoming critical alerts for zero-setup demos.
- **Full Platform Architecture (Planned / In `LIFELINK.md`):** Designed to integrate with a React Native + Expo mobile SOS app, Google Gemini multimodal triage, Firebase Cloud Messaging (FCM), and Supabase Realtime.

---

## Tech Stack

- **Frontend:** React 18, Vite 5, React Router DOM
- **Maps & Icons:** Leaflet, React Leaflet, Lucide React
- **Backend / Realtime:** Supabase JS SDK (with local mock realtime client in `src/lib/supabase.js`)
- **AI & Mobile Architecture:** Google Gemini 1.5 Flash, React Native + Expo (see [`LIFELINK.md`](./LIFELINK.md))

---

## Project Structure

```text
lifelink/
├── LIFELINK.md                  # Full platform architecture & hackathon spec
└── hospital-dashboard/          # React + Vite Hospital Dashboard web app
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx              # Routes (/ Login, /dashboard)
        ├── main.jsx
        ├── lib/
        │   └── supabase.js      # Mock realtime emergency & responder stream
        ├── pages/
        │   ├── Login.jsx
        │   └── Dashboard.jsx
        ├── components/
        │   ├── EmergencyCard.jsx
        │   ├── EmergencyModal.jsx
        │   └── MapWrapper.jsx
        └── styles/
            ├── Login.css
            └── components.css
