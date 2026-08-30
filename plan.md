# Oil Spill Detective — Implementation Plan & Status
### PS26143 · AI-powered oil spill detection & ship attribution system

This document is a complete build spec and status log for the Oil Spill Detective system.

---

## 1. Project Summary

A web application that:
1. Ingests satellite imagery (SAR/optical) of an ocean region.
2. Detects oil spills automatically via computer vision intensity thresholding and morphological filtering.
3. Backward-simulates ocean drift using wind drag vectors and surface current fields to estimate origin time & location.
4. Pulls AIS ship position telemetry, flags transponder blackouts (>2 hrs), and cross-checks SAR ship returns for Dark Vessels.
5. Computes multi-factor suspect attribution scores ($0 - 100\%$) and generates official legal PDF evidence dossiers.

---

## 2. Design System & Tokens

### 2.1 Auth Screens
- Split-panel layout: left ~55% colored panel, right ~45% white panel, inside a large rounded outer card on light lavender page background.
- Left panel: purple gradient (`#7B4FE0` → `#5B32B8`), decorative wavy line clusters, dotted grid.
- Right panel: white background, bold dark heading ("Sign In"), pill-shaped inputs, gradient purple pill button.

**Color tokens (auth theme):**
```css
--auth-purple-start: #8257E5;
--auth-purple-end:   #5B32B8;
--auth-purple-deep:  #4A2A9E;
--auth-bg-page:      #C9BCEF;
--auth-white:        #FFFFFF;
--auth-text-dark:    #2B2140;
--auth-text-muted:   #8A83A0;
--auth-input-bg:     #F3F1FA;
```

### 2.2 Main Dashboard & Quick Links Pages
- Full dark theme, deep teal-to-navy gradient background (`#0B1E23` → `#123A3F` → `#1B2340`) with blurred color blobs.
- Shell: Large rounded dark card (`#0E1B22`, ~24px radius, border `rgba(255,255,255,0.08)`).
- Top nav bar: Clean brand logo left, horizontal route navigation buttons (`Dashboard`, `Global Map`, `Analytics`, `Reports`) center-right.
- Left sidebar: Status filter buttons (`All Incidents`, `New`, `Investigating`, `Attributed`, `Closed`) + Quick Links (`Global Map`, `Analytics`, `Dossiers`, `Settings`, `How It Works`).

**Color tokens (dashboard theme):**
```css
--dash-bg-1:        #0B1E23;
--dash-bg-2:        #123A3F;
--dash-bg-3:        #1B2340;
--dash-panel:       #101B22;
--dash-panel-border: rgba(255,255,255,0.08);
--dash-text-primary: #F5F6F7;
--dash-text-muted:  #9AA3A8;
--dash-accent-white: #FFFFFF;
--dash-pill-bg:     rgba(255,255,255,0.06);
```

---

## 3. Tech Stack

| Layer | Choice | Rationale / Implemented Package |
|---|---|---|
| Frontend | React + Vite + Tailwind CSS | Fast SPA rendering, CSS design tokens, Lucide icons |
| Backend | Python + FastAPI | Async REST endpoints, Pydantic schemas, SQLAlchemy ORM |
| Database | SQLite (via SQLAlchemy) | File-based, zero-config (`backend/app.db`) |
| Image Processing | OpenCV, NumPy, rasterio | SAR Intensity thresholding, morph-filters, connected components |
| Drift Simulation | Custom Hydro-Lagrangian Model | Wind drag ($\alpha \approx 0.03 \times \vec{V}_{wind}$) + surface current stepping |
| Map & Charts | Leaflet.js (React-Leaflet) | Interactive global map, marker popups, drift circles |
| PDF Report Generation | ReportLab | Pure-Python valid `%PDF-1.4` generation without system C-library dependencies |

---

## 4. Database Schema (SQLite)

```sql
-- Users (for authentication)
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Raw satellite imagery metadata
CREATE TABLE satellite_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source TEXT NOT NULL,              -- 'sentinel-1', 'sentinel-2', 'upload'
    file_path TEXT NOT NULL,
    capture_time TIMESTAMP NOT NULL,
    bbox_min_lat REAL, bbox_min_lon REAL,
    bbox_max_lat REAL, bbox_max_lon REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Detected spill incidents
CREATE TABLE spills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    image_id INTEGER REFERENCES satellite_images(id),
    detected_lat REAL NOT NULL,
    detected_lon REAL NOT NULL,
    detected_time TIMESTAMP NOT NULL,
    area_km2 REAL,
    oil_type_estimate TEXT,             -- 'Heavy Crude Oil', 'VLSFO', 'Sludge', etc.
    confidence REAL,                    -- 0.0 - 1.0 confidence score
    status TEXT DEFAULT 'new',          -- new / investigating / attributed / closed
    mask_path TEXT,                     -- path to binary segmentation mask PNG
    image_url TEXT,                     -- regional satellite photo preview URL
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Backward drift estimates (origin probability contour)
CREATE TABLE drift_estimates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    spill_id INTEGER REFERENCES spills(id),
    origin_lat REAL,
    origin_lon REAL,
    origin_time_earliest TIMESTAMP,
    origin_time_latest TIMESTAMP,
    probability_radius_km REAL,
    model_used TEXT DEFAULT 'lagrangian_backward',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Vessel database (AIS tracked or SAR detected)
CREATE TABLE vessels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mmsi TEXT,                          -- NULL if dark vessel
    name TEXT,
    vessel_type TEXT,
    flag_country TEXT,
    is_dark_vessel BOOLEAN DEFAULT 0
);

-- AIS position tracks
CREATE TABLE ais_positions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vessel_id INTEGER REFERENCES vessels(id),
    lat REAL NOT NULL,
    lon REAL NOT NULL,
    speed_knots REAL,
    heading REAL,
    timestamp TIMESTAMP NOT NULL
);

-- AIS transponder gaps (>2 hrs)
CREATE TABLE ais_gaps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vessel_id INTEGER REFERENCES vessels(id),
    gap_start TIMESTAMP NOT NULL,
    gap_end TIMESTAMP NOT NULL,
    last_known_lat REAL,
    last_known_lon REAL,
    resumed_lat REAL,
    resumed_lon REAL
);

-- Suspect scoring per spill
CREATE TABLE suspect_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    spill_id INTEGER REFERENCES spills(id),
    vessel_id INTEGER REFERENCES vessels(id),
    proximity_score REAL,
    timing_score REAL,
    ais_gap_score REAL,
    behavior_anomaly_score REAL,
    cargo_type_match_score REAL,
    total_score REAL NOT NULL,
    rank INTEGER,
    evidence_summary TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Generated evidence dossiers
CREATE TABLE dossiers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    spill_id INTEGER REFERENCES spills(id),
    file_path TEXT NOT NULL,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 5. Completed Implementation & Features Summary

1. **Automated SAR Detection Engine (`backend/services/detection.py`)**:
   - OpenCV grayscale normalization, binary thresholding (`THRESH_BINARY_INV`), morphological noise filtering (`MORPH_OPEN`/`MORPH_CLOSE`), connected components analysis, and GeoTIFF affine coordinate mapping.
2. **Pure-Python ReportLab PDF Engine (`backend/services/dossier_generator.py`)**:
   - Replaced WeasyPrint with `reportlab` to produce uncorrupted `%PDF-1.4` evidence dossiers with incident tables, origin contours, suspect rankings, and legal audit notices.
3. **Regional Satellite Imagery Bank (`backend/services/regional_imagery.py`)**:
   - Dynamically assigns regional SAR satellite photos (`/previews/...`) to spills based on GPS coordinates $(\text{Lat}, \text{Lon})$.
4. **Multi-Criteria Filter Bar (`frontend/src/components/FilterBar.jsx`)**:
   - Search bar (ID, oil classification, status, coords), region dropdown (Gulf of Mexico, Mauritius, Malacca Strait, North Sea, Peru), oil type dropdown, and one-click clear filters button.
5. **Interactive Quick Links Suite**:
   - **Global Map (`/global-map`)**: Simultaneous multi-incident world map with interactive Leaflet markers and regional popup cards.
   - **Analytics (`/analytics`)**: Metric telemetry cards, investigation status progress bars, and regional hotspot risk levels.
   - **Dossiers Archive (`/dossiers`)**: Searchable legal dossier registry with 1-click PDF downloads.
   - **Settings (`/settings`)**: Interactive sliders for tuning SAR intensity thresholds, minimum slick area, and suspect scoring weights.
   - **How It Works (`/how-it-works`)**: Interactive 5-step engineering architecture breakdown and user guide.
6. **Card Image Previews (`frontend/src/components/SpillCard.jsx`)**:
   - Cards display regional satellite imagery previews returned directly from the `image_url` property in API responses.
7. **Clean Navigation Header**:
   - Removed static sign-in, notification bell, and logout icons for a streamlined user interface.