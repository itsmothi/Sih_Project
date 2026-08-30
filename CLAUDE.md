# Claude Project Guide: Oil Spill Detective

## Project Overview
AI-powered oil spill detection and ship attribution system.
- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: FastAPI, SQLAlchemy, SQLite
- **Key Features**: SAR image processing, Lagrangian drift simulation, AIS gap analysis, Suspect scoring.

## Build Status
- [x] Phase 1: Foundation & Auth
- [x] Phase 2: Dashboard Shell
- [x] Phase 3: Imagery & Spill Detection
- [x] Phase 4: Drift Simulation & Origin Analysis
- [x] Phase 5: Vessel Tracking & Dark Vessels
- [x] Phase 6: Suspect Scoring & Evidence
- [x] Phase 7: Final Polish & Demo Data

## Development Commands
- **Backend**: `cd backend && source venv/bin/activate && uvicorn main:app --reload`
- **Frontend**: `cd frontend && npm run dev`
- **DB**: SQLite (`app.db`)

## Style Guidelines
- **Frontend**: 
    - Auth: Purple gradient, split-panel.
    - Dashboard: Dark glassmorphic, deep teal/navy.
    - Components: Pill-shaped buttons/inputs, rounded corners (~24px).
- **Backend**: FastAPI with Pydantic schemas and SQLAlchemy ORM.
