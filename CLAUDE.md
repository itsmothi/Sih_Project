# Claude Project Guide: Oil Spill Detective

## Project Overview
AI-powered oil spill detection and ship attribution system.
- **Frontend**: React, Vite, Tailwind CSS, Lucide Icons, Leaflet
- **Backend**: FastAPI, SQLAlchemy, SQLite, ReportLab, OpenCV, Rasterio
- **Key Features**: Automated SAR image thresholding, Lagrangian ocean drift simulation, AIS transponder gap analysis, Dark vessel attribution, ReportLab PDF dossier generation.

## Build Status
- [x] Phase 1: Foundation & Auth
- [x] Phase 2: Dashboard Shell & Theme Integration
- [x] Phase 3: SAR Imagery Processing & Spill Detection Engine
- [x] Phase 4: Hydrodynamic Backward Drift Simulation & Origin Mapping
- [x] Phase 5: AIS Vessel Tracking & Dark Vessel Attribution
- [x] Phase 6: Multi-Factor Suspect Scoring & Evidence Dossier Generation
- [x] Phase 7: Historical Demo Cases, Quick Links Navigation & Final Polish

## Recent Implementation Enhancements
- **ReportLab PDF Engine**: Replaced WeasyPrint with `reportlab` in `backend/services/dossier_generator.py` for 100% valid, uncorrupted `%PDF-1.4` evidence report downloads without requiring external system C-libraries.
- **Regional Imagery Database**: Added `image_url` column to `Spill` schema and built `backend/services/regional_imagery.py` to automatically assign authentic SAR satellite photos relative to geographic coordinates.
- **Interactive Quick Links Navigation**:
  - `Global Map (/global-map)`: Simultaneous world Leaflet map displaying all active spill markers, drift radii, and incident cards.
  - `Analytics (/analytics)`: Telemetry dashboard featuring total area (km²), attribution rate %, detection confidence, and regional risk hotspot breakdown.
  - `Dossiers Archive (/dossiers)`: Searchable legal report registry with 1-click PDF download triggers.
  - `Settings (/settings)`: Interactive sliders for tuning SAR intensity thresholds, minimum slick area, and suspect scoring weights ($w_1, w_2, w_3, w_4$).
  - `How It Works (/how-it-works)`: Step-by-step engineering architecture breakdown and user guide.
- **Dynamic Filter Bar**: Integrated multi-criteria search, region filtering (Gulf of Mexico, Mauritius, Malacca Strait, North Sea, Peru), oil classification filtering, and one-click clear filters in `Dashboard.jsx`.
- **Card Image Previews**: Enhanced `SpillCard.jsx` to render satellite preview images directly from the backend API response payload.
- **Cleaned Header**: Streamlined top navigation bar by removing mock sign-in, alert bell, and logout icons.

## Development Commands
- **Backend**: `cd backend && source venv/bin/activate && uvicorn main:app --reload --host 127.0.0.1 --port 8000`
- **Frontend**: `cd frontend && npm run dev`
- **Database Seeding**: `cd backend && source venv/bin/activate && python seed.py`
- **DB**: SQLite (`backend/app.db`)

## Style Guidelines
- **Frontend**: 
    - Auth: Purple gradient, split-panel.
    - Dashboard: Dark glassmorphic, deep teal/navy (`#0B1E23` → `#123A3F` → `#1B2340`).
    - Components: Pill-shaped buttons/inputs, rounded corners (~24px).
- **Backend**: FastAPI with Pydantic schemas, SQLAlchemy ORM, and ReportLab PDF generation.
