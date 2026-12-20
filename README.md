# SAT RADAR — Real-Time 3D Satellite Tracking & Orbital Telemetry Platform

[![Live Demo](https://img.shields.io/badge/Demo-Live%20on%20Firebase-0284c7?style=for-the-badge&logo=firebase&logoColor=white)](https://sat-radar.web.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg?style=for-the-badge)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19.0-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-r183-black?style=for-the-badge&logo=three.js)](https://threejs.org/)

An interactive real-time 3D Earth satellite tracker and aerospace mission console powered by SGP4 orbital propagation, Three.js, and an onboard AI telemetry specialist. SAT RADAR simulates true physical orbital scaling across Low Earth Orbit (LEO), Medium Earth Orbit (MEO), Geostationary Orbit (GEO), and Highly Elliptical Orbit (HEO), with real-time NORAD Two-Line Element (TLE) synchronization and an integrated ESA Zero Debris compliance engine.

🔗 **Live Deployment:** [https://sat-radar.web.app](https://sat-radar.web.app) (also hosted on [https://sat-radar.vercel.app](https://sat-radar.vercel.app))

---

## 📸 Screenshots

### Real-Time 3D Globe, ISS Telemetry & Mission Console
![SAT RADAR Overview](docs/screenshots/overview.png)

### Multi-Regime Orbital Trajectories (LEO, MEO, GEO, HEO)
![Orbital Trajectories Overview](docs/screenshots/orbits-all.png)

### ESA Space Debris Compliance & Live Gemini AI Console
![Space Debris Assessment & Gemini AI](docs/screenshots/debris-ai-console.png)

---

## 🌟 Key Features

### 1. High-Precision 3D Earth & Orbital Visualization
- **Physically Proportional Orbital Scaling**: True radial proportions from Earth's geoid ($R_{\text{Earth}} = 6,371\text{ km}$), visually differentiating LEO (400–800 km), MEO navigation constellations (~20,000 km), and GEO telecom belts (35,786 km).
- **Interactive Three.js Globe**: Multi-layer procedural Earth with high-resolution Blue Marble day texture, night lights, specular water reflections, dynamic cloud layer rotation, and atmospheric scattering glow.
- **Orbital Vector Trajectories**: Dynamic real-time calculation of complete 3D orbital path loops using Keplerian and perturbation vectors via SGP4 propagation.

### 2. Live Ephemeris & CelesTrak Fleet Synchronization
- Synchronizes with official **CelesTrak NORAD GP ephemeris** feeds (Space Stations, Brightest, Starlink, Weather, GPS, Galileo, GLONASS, GEO telecom fleets, and Science observatories).
- Automatic startup propagation and on-demand constellation imports with CORS fallback routing.

### 3. Spacecraft Dossier & Telemetry Console
- **Subsystem Breakdown**: Propulsion type (chemical bipropellant, Hall-effect electric ion, argon/xenon, cold gas), onboard instrumentation payloads, mass budget (dry vs. launch mass), electrical power generation, and RF communication bands (S, X, Ku, Ka, optical lasers).
- **Live Telemetry Stream**: Altitude (km), orbital velocity (km/h & km/s), revolution period (minutes), orbital inclination (°), and geodetic subsatellite coordinates.

### 4. Space Debris Assessment & ESA Zero Debris Charter
- **Operational State Tracking**: Visual differentiation between active satellites (radar green) and dead/defunct debris objects (warning rose).
- **ESA Zero Debris Charter (2030)**: Automatic verification of the 5-year post-mission LEO deorbit mandate and GEO graveyard orbit re-orbiting (+300 km above GEO).
- **International Federation Rules (IADC / FCC)**: Verification of the IADC 25-year rule, FCC 5-year rule, and energy passivation protocols (fuel venting and battery isolation).
- **Historic Debris Targets**: Live tracking of prominent derelict targets such as **Envisat** (8.2-ton derelict hazard at 770 km) and **Vanguard 1** (oldest human-made object in orbit, launched 1958).

### 5. Onboard AI Aerospace Mission Specialist
- Dedicated mission console providing instantaneous engineering insights into spacecraft propulsion, payload instruments, lifetime expectations, and debris compliance.
- **Dual Engine Architecture**: Runs offline out-of-the-box via a built-in aerospace expert knowledge base, with optional Google Gemini API connectivity for expanded multi-turn reasoning.

---

## 🛠️ Tech Stack & System Architecture

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | React 19 + TypeScript | Component lifecycle, state management, and strict type safety |
| **3D Graphics Engine** | Three.js | WebGL rendering, spherical coordinate mapping, camera OrbitControls, and custom canvas sprites |
| **Orbital Mechanics** | `satellite.js` (v5.0.0 SGP4/SDP4) | Pure-JS high-speed propagation of NORAD Two-Line Element sets into ECI/geodetic coordinates |
| **Styling & Theme** | Tailwind CSS v4 | Professional ESA-inspired deep navy (`#0a1628` / `#0d1b35`) engineering control room theme |
| **Icons & UI** | Lucide React | Minimalist aerospace telemetry icons |
| **Data Sources** | CelesTrak (NORAD GP API) | Live orbital element sets with AllOrigins CORS proxy fallback |
| **AI Specialist** | Custom Local Expert Engine + Gemini API | Multi-turn aerospace reasoning and space debris analysis |

### System Data Flow

```mermaid
flowchart LR
    A["NORAD TLE Sets<br/>(CelesTrak / Catalog)"] --> B["SGP4 Propagator<br/>(satellite.js)"]
    B --> C["Geodetic Telemetry<br/>(Lat, Lon, Alt, Velocity)"]
    C --> D["Three.js Coordinate Engine<br/>(Physical Orbital Scaling)"]
    D --> E["Interactive 3D Globe &<br/>Vector Trajectories"]
    C --> F["Space Debris Engine<br/>(ESA / IADC Evaluation)"]
    F --> G["Mission Telemetry Dossier &<br/>AI Specialist Console"]
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18.0 or higher recommended)
- `npm` or `yarn` / `pnpm`

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/arcmoura-source/satellite-visualizer.git
   cd satellite-visualizer
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables (Optional):**
   Copy `.env.example` to `.env` if you wish to use an external Google Gemini API key (the application functions completely out-of-the-box without it using the local aerospace specialist engine):
   ```bash
   cp .env.example .env
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

5. **Build for Production:**
   ```bash
   npm run build
   ```
   The production-ready static assets will be compiled into the `dist/` directory.

---

## 🛰️ Orbital Regimes Reference

| Regime | Altitude Range | Target Types in SAT RADAR |
|---|---|---|
| **LEO** (Low Earth Orbit) | $160\text{ km} - 2,000\text{ km}$ | ISS, Tiangong CSS, Hubble, Starlink, Sentinel-2A, Landsat 9, Envisat |
| **MEO** (Medium Earth Orbit) | $2,000\text{ km} - 35,000\text{ km}$ | GPS (NAVSTAR), Galileo, GLONASS, BeiDou, O3b mPOWER, Vanguard 1 |
| **GEO** (Geostationary Orbit) | $\sim 35,786\text{ km}$ (circular) | Meteosat-11, GOES-16, SES-17, Inmarsat-6 F1, GOES-8 (Graveyard) |
| **HEO** (Highly Elliptical Orbit) | $500\text{ km} - 133,000+\text{ km}$ | Molniya-1-93, Chandra X-Ray Observatory, JWST (Sun-Earth L2) |

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
