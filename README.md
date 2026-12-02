# Smart Agriculture AI — Real-Time Precision Farming OS

> A modern, full-stack precision agriculture web application designed for farmers, agronomists, and agricultural researchers to monitor crop vigor, soil dynamics, microclimates, and automated irrigation in real time.

---

## 🌾 Platform Highlights

- **Nature-Inspired Design**: Forest green, emerald, and lime accents with soft shadows, responsive typography, and intuitive Lucide icons.
- **Dynamic Overview Dashboard**: 8 live KPI cards with real-time sparklines, continuous trend metrics, and instant action triggers.
- **Interactive Geospatial Farm Layout**: Vector SVG GIS map with layer toggles (Crop Health, Soil Moisture, Soil Temperature, Irrigation Lines, and NDVI Vegetation Index), clickable sectors, and live environmental overlay.
- **Crop Health & Pathology Intelligence**: Multi-spectral NDVI analysis, phenology growth timeline, plant stress indicators, and an AI Plant Disease Detection Scanner with symptoms, etiology, and multi-step treatment protocols.
- **Soil & IoT Sensor Fleet Monitoring**: Real-time grid of 20 physical telemetry nodes (Soil Moisture, Temperature, pH, NPK, Light Intensity, Weather), with live battery & signal tracking, threshold calibration, and 24-hour packet histories.
- **Smart Irrigation Automation**: Zone solenoid valve management (Zone A North Field, Zone B Greenhouse, Zone C Tomato Field, Zone D Wheat Field) with auto/manual modes, soil moisture thresholds, confirmation dialogs, and real-time water accumulation.
- **Microclimate Weather Intelligence**: 24-hour and 7-day agricultural synoptic outlooks, rain probability charts, and operational farm advisories (spraying windows, heat/frost protection).
- **Rule-Based AI Insights**: Actionable directives categorized by priority (Critical, High, Medium, Low) that execute immediate farm actions with one click.
- **Incident & Alert Command Center**: Real-time incident feed with severity badges, acknowledge, mark resolved, and snooze controls.
- **Analytics & Data Studio**: Multi-metric interactive Recharts, custom date ranges (Today, 7D, 30D), CSV data exports, and print-ready agricultural reports.
- **Farm & Sector Management**: Full CRUD capabilities for farms, fields, crop assignments, and planting calendars.
- **Resilient Real-Time Architecture**: WebSocket streaming from a FastAPI backend with continuous physics-based bounded simulation, and an automated client-side fallback simulation engine so the dashboard is always live and never crashes.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4
- **Visualizations**: Recharts, SVG GIS Canvas
- **Icons**: Lucide React
- **Celebration Effects**: Canvas Confetti

### Backend
- **Server**: FastAPI + Uvicorn
- **Real-Time**: WebSockets (`/ws/live`) with exponential backoff & heartbeat
- **Database**: SQLAlchemy + SQLite (`smart_farming.db`)
- **Simulation**: Physics-bounded agronomic simulation engine (diurnal cycle, evapotranspiration, automated pump triggers, alert threshold crossing)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Python (3.10+)

### 1. Backend Setup & Startup
```bash
# Navigate to project root
cd "c:\Users\HP\Desktop\farming ai project"

# Install backend dependencies (if needed)
pip install -r backend/requirements.txt

# Start the FastAPI server on port 8008
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8008 --reload
```
The REST API will be available at `http://127.0.0.1:8008/api` and WebSocket at `ws://127.0.0.1:8008/ws/live`.
Interactive Swagger API documentation: `http://127.0.0.1:8008/docs`.

### 2. Frontend Setup & Startup
```bash
# In a new terminal window
cd "c:\Users\HP\Desktop\farming ai project\frontend"

# Install dependencies (already prepared)
npm install

# Start Vite dev server
npm run dev
```
Open your browser at `http://127.0.0.1:5173/`.

---

## 📡 API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard/overview` | Live farm metrics, sparklines, alerts, insights |
| `WS` | `/ws/live` | WebSocket real-time telemetry streaming |
| `GET` / `POST` | `/api/farms` | List and register farm facilities |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/fields` | CRUD operations for cultivation fields |
| `GET` / `POST` | `/api/sensors` | List and deploy IoT sensor nodes |
| `GET` | `/api/sensors/{id}/history` | Retrieve 24-hour telemetry readings |
| `GET` | `/api/crop-health` | Crop vigor scores and NDVI distribution |
| `POST` | `/api/crop-health/diagnose` | AI Foliar pathology disease detection |
| `GET` | `/api/irrigation/zones` | Retrieve all 4 irrigation zone states |
| `POST` | `/api/irrigation/start` | Open solenoid valve & start pump |
| `POST` | `/api/irrigation/stop` | Emergency halt pump |
| `PUT` | `/api/irrigation/settings` | Update thresholds, durations, auto mode |
| `GET` | `/api/weather` | Current weather, 24h & 7d forecasts |
| `GET` / `POST` | `/api/insights` | Actionable agronomic AI directives |
| `GET` / `PATCH` | `/api/alerts` | Incident feed, acknowledge, resolve, snooze |
| `GET` | `/api/analytics` | Historical trends & analytics |
| `GET` | `/api/reports/export` | Executive report metadata |
| `GET` / `PUT` | `/api/settings` | System preferences and units |
