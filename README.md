<p align="center">
  <a href="https://github.com/ByteBySway/EV-Battery-Shield">
    <img src="src/assets/ev_battery_shield_minimal_banner.jpg" width="100%" alt="EV Battery Shield Banner" />
  </a>
</p>

<p align="center">
  <strong>Intelligent Real-time Thermal Telemetry &amp; Thermal Runaway Mitigation for Electric Vehicles.</strong>
</p>

<p align="center">
  <a href="https://ev-battery-shield.vercel.app">
    <img src="https://img.shields.io/badge/Live%20Demo-Vercel%20Deployed-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live App" />
  </a>
  <img src="https://img.shields.io/badge/Vite-6.1.0-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind--CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind" />
</p>

<p align="center">
  EV Battery Shield is a real-time thermal monitoring and predictive diagnostic web app designed to help prevent thermal runaway incidents in electric vehicles. It combines live sensor simulation (temperature, voltage, current, charge level), configurable safety thresholds, fleet tracking, interactive trend charts, CSV/report exports, and a built-in battery assistant.
</p>

---

## Core Pipeline &amp; Telemetry Architecture

```mermaid
flowchart TD
  Sensors["EV Battery Sensors"] -->|"Temp, Volt, Cell Balance"| Stream["Real-time Telemetry Stream"]
  Stream --> Dashboard["Live Dashboard HUD"]
  Stream --> Trend["Trends &amp; Predictive Layer"]

  Dashboard --> Alert["Configurable Threshold Alerts"]
  Trend --> AI["Battery Assistant Chat"]

  Alert --> Control["Safety &amp; Emergency Controls"]
  AI --> Control
```

* **Telemetry Engine**: Smooth real-time simulation with user-configurable warning/critical thresholds (°C/°F, min/max voltage, sound alerts)
* **Frontend &amp; Styling**: React 18, Vite 6, Tailwind CSS, Framer Motion, Radix UI primitives, Lucide Icons, Recharts
* **Data Layer**: Works out of the box in standalone mode using `localStorage` persistence; automatically connects to Base44 when environment variables are provided
* **Performance &amp; Reliability**: Route-level code splitting (`React.lazy` + `Suspense`), vendor chunking, React `ErrorBoundary`, and Vercel security/cache headers

---

## Key Functional Modules

| Portal Page | Purpose &amp; Scope | Highlights |
| :--- | :--- | :--- |
| **Dashboard** | Telemetry HUD &amp; Status | Live gauges, battery visual, quick stats, safety warnings synced with Settings |
| **Alerts** | Alert Management | Filter by All, Unread, Warning, Critical, Resolved; mark read/resolved |
| **Trends (Graphs)** | Historic Telemetry Charts | Recharts timelines for temperature, voltage, current, and charge level |
| **AI Chat** | Battery Assistant | Data-aware guidance for thermal runaway, charging habits, lifespan, and trends |
| **Fleet** | Fleet Overview | Status summary and per-vehicle health cards with status filtering |
| **Export / Data Export** | Reporting | Date-range CSV export and summary safety report downloads |
| **Green Energy** | Environmental Impact | Eco score, energy saved, CO₂ reduced, and optimal charging window |
| **Safety Info &amp; Case Studies** | Education | Thermal runaway science, real-world fire incidents, and emergency helplines |
| **Before / After** | Awareness Comparison | Interactive view comparing monitored vs. unmonitored EV batteries |
| **Settings** | Preferences | Vehicle info, notification/sound toggles, validated temp/voltage thresholds, °C/°F unit |

---

## Local Installation &amp; Setup

### Prerequisites
Node.js 20+ and npm.

### 1. Clone &amp; Install
```bash
git clone https://github.com/ByteBySway/EV-Battery-Shield.git
cd EV-Battery-Shield
npm install
```

### 2. Optional Backend Configuration
The app runs cleanly out of the box in standalone mode (`localStorage` persistence) with **no environment variables required**.

To connect to a live Base44 backend, add these environment variables locally or in Vercel:
```env
VITE_BASE44_APP_ID=your_app_id
VITE_BASE44_BACKEND_URL=https://your-backend-url
```

### 3. Develop, Lint, Typecheck &amp; Build
```bash
npm run dev        # Start local dev server (http://localhost:5173)
npm run lint       # Run ESLint across src/
npm run typecheck  # Run tsc check via jsconfig.json
npm run build      # Create optimized production build in dist/
```

---

## License
This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
