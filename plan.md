# Oil Spill Detective — Implementation Plan
### PS26143 · AI-powered oil spill detection & ship attribution system

This document is a complete build spec. It is written so it can be handed directly to a coding assistant (Claude Code) to implement end-to-end with minimal back-and-forth.

---

## 1. Project summary

A web app that:
1. Ingests a satellite image (SAR/optical) of an ocean area.
2. Detects an oil spill in it (or accepts a pre-marked spill for demo purposes).
3. Backward-simulates ocean drift to estimate spill origin time/location.
4. Pulls AIS ship data for that area/time window, flags ships with AIS gaps.
5. Scores nearby ships as suspects and outputs a ranked list + evidence dossier.

Two UI modes, styled from your reference screenshots:
- **Auth screens** (Sign In / Sign Up) — purple gradient split-panel style, like Image 1.
- **Main app dashboard** (spill catalog, spill detail, suspect ranking) — dark glassmorphic style, like Image 2.

---

## 2. Design system (extracted from your reference images)

### 2.1 Auth screens (Image 1 style)
- Split-panel layout: left ~55% colored panel, right ~45% white panel, both inside a large rounded outer card on a light lavender page background.
- Left panel: purple gradient (`#7B4FE0` → `#5B32B8` diagonal), decorative white-stroke wavy line clusters (bottom-right and top-left corners), a dotted grid pattern (top-right), thin outline circles and plus-sign icons scattered as decoration.
- Left panel copy: large bold white heading ("Welcome back!") + smaller muted white subtext.
- Right panel: white background, bold dark heading ("Sign In"), pill-shaped input fields with light gray fill and icon prefix, "Remember me" checkbox + "Forgot password?" link row, full-width gradient purple pill button, small footer link line.
- Border radius: large (~24px) on the outer card, pill (~9999px) on inputs/buttons.

**Color tokens (auth theme):**
```
--auth-purple-start: #8257E5
--auth-purple-end:   #5B32B8
--auth-purple-deep:  #4A2A9E
--auth-bg-page:      #C9BCEF
--auth-white:        #FFFFFF
--auth-text-dark:    #2B2140
--auth-text-muted:   #8A83A0
--auth-input-bg:     #F3F1FA
```

### 2.2 Main dashboard (Image 2 style)
- Full dark theme, deep teal-to-navy gradient background (`#0B1E23` → `#123A3F` → `#1B2340`), subtle blurred color blobs for depth.
- Content sits inside a large rounded dark card (`#0E1B22`, ~24px radius, soft border `rgba(255,255,255,0.08)`), floating over the gradient background — a "glass panel on gradient" look.
- Top nav bar inside the card: logo/brand left, horizontal nav links center-right, all in muted white/gray text, 13–14px.
- Hero row: bold white heading with one phrase in a muted/gray weight for contrast, plus a filter bar below (pill-style dropdown filters + a solid white "Explore" button with dark text — the one high-contrast element on the page).
- Left sidebar: category filters as a vertical list, one item pill-highlighted (white bg, dark text) to show active state, section subheads in uppercase small muted gray.
- Result cards: dark card row with thumbnail image (rounded, left), title + rating row, location + date meta row (gray, small, icon-prefixed), price top-right, two stacked pill buttons (primary white "Book Now", secondary outline "Details").

**Color tokens (dashboard theme):**
```
--dash-bg-1:        #0B1E23
--dash-bg-2:        #123A3F
--dash-bg-3:         #1B2340
--dash-panel:        #101B22
--dash-panel-border: rgba(255,255,255,0.08)
--dash-text-primary: #F5F6F7
--dash-text-muted:   #9AA3A8
--dash-accent-white: #FFFFFF
--dash-pill-bg:      rgba(255,255,255,0.06)
```

### 2.3 Mapping this style to the oil-spill app
| Reference element | Reused as |
|---|---|
| Auth split-panel | Sign In / Sign Up pages |
| Dark glass dashboard card | Main app shell (all pages after login) |
| "Explore" filter bar | Spill search/filter bar (location, date range, status) |
| Retreat result cards | Spill incident cards (thumbnail = spill image, "price" slot = confidence score, "Book Now"/"Details" = "View Dossier"/"Details") |
| Sidebar categories | Filter by spill status: New / Investigating / Attributed / Closed |
| Left decorative panel | Reused on Sign In/Up and also as the empty-state / landing hero panel |

Both themes share: **Poppins** or **Inter** font (headings semi-bold, body regular), pill-shaped buttons/inputs, generous rounded corners, icon-prefixed meta text, no drop shadows — flat colors with soft borders only.

---

## 3. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | React + Vite + Tailwind CSS | Fast, matches the CSS variable system above easily |
| Backend | Python + FastAPI | Best ecosystem for image processing (rasterio, numpy, opencv) and ML |
| Database | SQLite (via SQLAlchemy) | Zero-config, file-based, perfect for hackathon/demo scale |
| Image processing | OpenCV, NumPy, rasterio/GDAL | SAR image handling, thresholding, blob detection |
| Drift simulation | OpenDrift (Python) or a simplified custom Lagrangian model | Free, open-source ocean drift simulator |
| Charts/map | Leaflet.js (map) + Chart.js (any charts) | Free, lightweight |
| Task/queue (optional) | Simple background thread or `asyncio` tasks | Avoid overengineering for a hackathon build |

---

## 4. Free API / data providers

### 4.1 Satellite imagery (SAR + optical)
| Provider | What it gives | Notes |
|---|---|---|
| **Copernicus Data Space Ecosystem** (`dataspace.copernicus.eu`) | Free Sentinel-1 (SAR) + Sentinel-2 (optical) imagery, REST + OData API, free account | **Primary recommendation.** Official ESA source, generous free access, has a Process API for on-the-fly image requests. |
| **ASF Vertex / Alaska Satellite Facility** (`search.asf.alaska.edu`) | Free Sentinel-1 SAR downloads (GeoTIFF/SAFE), search API | Good backup, specializes in SAR archives, free NASA-affiliated. |
| **Google Earth Engine** (`earthengine.google.com`) | Free (non-commercial/research use) access to Sentinel-1/2 collections + huge compute for processing, Python/JS API | Very useful if you want server-side preprocessing without downloading raw scenes yourself. |
| **NASA Earthdata / MODIS** (`earthdata.nasa.gov`) | Free ocean color & environmental data, useful for supplementary context | Lower resolution, good for wide-area monitoring context. |

For the hackathon demo: pull a handful of real Sentinel-1 scenes ahead of time from Copernicus Data Space Ecosystem for known historical spill events, store them locally, and call the live API only for the "search new imagery" demo path.

### 4.2 AIS ship tracking data
| Provider | What it gives | Notes |
|---|---|---|
| **AISstream.io** (`aisstream.io`) | Free real-time global AIS via WebSocket, no credit card, JSON messages (position, ship info) | **Primary recommendation.** Easiest free real-time AIS source, well documented, has bounding-box + message-type filters. |
| **AISHub** (`aishub.net`) | Free aggregated AIS data (XML/JSON/CSV) — requires contributing your own AIS feed OR applying as a data consumer | Good secondary source; approval process needed. |
| **Global Fishing Watch API** (`globalfishingwatch.org`) | Free API (registration required) with historical AIS-derived vessel tracks and "AIS gap"/loitering event datasets already computed | Extremely useful — they already publish **AIS disabling event** datasets, which is directly relevant to your dark-vessel detection feature. Strongly consider this as a second AIS source specifically for historical gap analysis and demo data. |

For the hackathon demo: since AISstream.io is real-time only, pre-fetch and cache a window of AIS messages for your demo region into SQLite ahead of time so the demo doesn't depend on live traffic being present in that exact spot during judging.

### 4.3 Ocean current & wind data (for drift simulation)
| Provider | What it gives |
|---|---|
| **NOAA OSCAR** ocean surface currents (free, `podaac.jpl.nasa.gov`) | Global surface current velocity fields |
| **Copernicus Marine Service** (`marine.copernicus.eu`) | Free ocean current + wave data, requires free account |
| **NOAA GFS / Open-Meteo** (`open-meteo.com`) | Completely free, no-key wind forecast/historical API — simplest option for wind input |

---

## 5. Database schema (SQLite)

```sql
-- Users (for login/demo auth)
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Raw satellite images ingested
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
    detected_time TIMESTAMP NOT NULL,   -- when the image was captured
    area_km2 REAL,
    oil_type_estimate TEXT,             -- 'sheen','emulsion','thick_slick'
    confidence REAL,                    -- 0-1 detection confidence
    status TEXT DEFAULT 'new',          -- new / investigating / attributed / closed
    mask_path TEXT,                     -- path to segmentation mask image
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Backward drift simulation results (origin probability zone)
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

-- Vessels seen (from AIS or SAR-only detection)
CREATE TABLE vessels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mmsi TEXT,                          -- NULL if dark/unidentified vessel
    name TEXT,
    vessel_type TEXT,
    flag_country TEXT,
    is_dark_vessel BOOLEAN DEFAULT 0    -- true if only SAR-detected, no AIS match
);

-- AIS position reports (track history)
CREATE TABLE ais_positions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vessel_id INTEGER REFERENCES vessels(id),
    lat REAL NOT NULL,
    lon REAL NOT NULL,
    speed_knots REAL,
    heading REAL,
    timestamp TIMESTAMP NOT NULL
);

-- Detected AIS broadcast gaps per vessel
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

-- SAR-detected vessel blobs (independent of AIS)
CREATE TABLE sar_vessel_detections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    image_id INTEGER REFERENCES satellite_images(id),
    lat REAL, lon REAL,
    estimated_length_m REAL,
    estimated_heading REAL,
    matched_vessel_id INTEGER REFERENCES vessels(id),  -- NULL if no AIS match (=dark)
    detected_at TIMESTAMP NOT NULL
);

-- Final suspect scoring per spill
CREATE TABLE suspect_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    spill_id INTEGER REFERENCES spills(id),
    vessel_id INTEGER REFERENCES vessels(id),
    proximity_score REAL,
    timing_score REAL,
    ais_gap_score REAL,
    behavior_anomaly_score REAL,
    cargo_type_match_score REAL,
    total_score REAL NOT NULL,          -- weighted combined score, 0-1
    rank INTEGER,
    evidence_summary TEXT,              -- JSON blob of human-readable reasons
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Generated evidence dossiers
CREATE TABLE dossiers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    spill_id INTEGER REFERENCES spills(id),
    file_path TEXT NOT NULL,            -- generated PDF/report path
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 6. Project folder structure

```
oil-spill-detective/
├── backend/
│   ├── main.py                     # FastAPI app entrypoint
│   ├── database.py                 # SQLAlchemy engine/session, SQLite file
│   ├── models.py                   # ORM models matching schema above
│   ├── schemas.py                  # Pydantic request/response schemas
│   ├── routers/
│   │   ├── auth.py                 # signup/login (JWT or session)
│   │   ├── spills.py               # CRUD + list/detail endpoints
│   │   ├── images.py                # upload/fetch satellite imagery
│   │   ├── ais.py                  # AIS ingestion + gap queries
│   │   └── suspects.py             # scoring + dossier generation
│   ├── services/
│   │   ├── detection.py            # spill detection from SAR image (OpenCV)
│   │   ├── drift_model.py          # backward Lagrangian drift simulation
│   │   ├── ais_gap_finder.py       # gap detection logic
│   │   ├── sar_vessel_detect.py    # ship blob detection in SAR image
│   │   ├── scoring.py              # Bayesian/weighted suspect scoring
│   │   └── dossier_generator.py    # PDF report builder
│   ├── integrations/
│   │   ├── copernicus_client.py    # Copernicus Data Space API wrapper
│   │   ├── aisstream_client.py     # AISstream.io websocket client
│   │   └── weather_client.py       # Open-Meteo wind data wrapper
│   ├── data/app.db                 # SQLite database file
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── theme/
│   │   │   ├── auth-theme.css      # tokens from section 2.1
│   │   │   └── dashboard-theme.css # tokens from section 2.2
│   │   ├── pages/
│   │   │   ├── SignIn.jsx
│   │   │   ├── SignUp.jsx
│   │   │   ├── Dashboard.jsx       # spill catalog (card list + filters)
│   │   │   ├── SpillDetail.jsx     # map, drift zone, suspect ranking
│   │   │   └── Dossier.jsx         # evidence report view
│   │   ├── components/
│   │   │   ├── SpillCard.jsx
│   │   │   ├── SuspectRankCard.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── MapView.jsx         # Leaflet map: spill + drift zone + ships
│   │   │   └── Sidebar.jsx
│   │   ├── api/client.js           # fetch wrapper to FastAPI backend
│   │   └── App.jsx
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

---

## 7. Build order (step-by-step, in dependency order)

1. **Scaffold repo** — create `backend/` (FastAPI + SQLAlchemy + SQLite) and `frontend/` (Vite + React + Tailwind) skeletons.
2. **Database** — implement `models.py` from the schema in Section 5, run migrations to create `app.db`.
3. **Auth** — signup/login endpoints, JWT issuance, `SignIn.jsx`/`SignUp.jsx` pages styled per Section 2.1.
4. **App shell** — dashboard layout, nav bar, sidebar, dark theme per Section 2.2, protected routing.
5. **Image ingestion** — `images.py` router: upload endpoint + `copernicus_client.py` to fetch a Sentinel-1 scene by bbox/date; store in `satellite_images` table.
6. **Spill detection** — `detection.py`: threshold + look-alike filtering on the SAR image, write results to `spills` table with mask image.
7. **Spill catalog UI** — `Dashboard.jsx` + `SpillCard.jsx` listing spills, filter bar wired to `status`/date/location filters.
8. **Drift simulation** — `drift_model.py` using `weather_client.py` (Open-Meteo) + a current field source; write `drift_estimates`.
9. **AIS ingestion** — `aisstream_client.py` pulling live/cached AIS messages into `vessels` + `ais_positions`.
10. **AIS gap detection** — `ais_gap_finder.py`: scan `ais_positions` per vessel for time gaps above a threshold (e.g. >2 hrs) and write `ais_gaps`.
11. **SAR vessel detection** — `sar_vessel_detect.py`: blob detection on the same SAR image for ship-sized bright returns, attempt match against `ais_positions` at that timestamp (distance threshold), unmatched = dark vessel, write `sar_vessel_detections`.
12. **Suspect scoring** — `scoring.py`: combine proximity, timing, AIS-gap presence, behavior anomaly, cargo-type match into `suspect_scores`, ranked per spill.
13. **Spill detail + map UI** — `SpillDetail.jsx` + `MapView.jsx`: show spill location, drift-estimated origin zone, nearby vessels (including dark ones flagged distinctly), ranked suspect list via `SuspectRankCard.jsx`.
14. **Dossier generation** — `dossier_generator.py` (use a simple HTML→PDF library) + `Dossier.jsx` to view/download.
15. **Polish pass** — empty states, loading states, error handling, seed script with 3–4 pre-loaded demo spills (for reliable live demo without depending on live APIs).

---

## 8. Notes for implementation accuracy

- Keep all API keys in `.env` (Copernicus client ID/secret, AISstream API key) — never hardcode.
- For the hackathon demo, **pre-cache** at least 2–3 full example cases (satellite image + AIS window + expected output) in SQLite seed data, since live satellite/AIS APIs can be slow or rate-limited during a live judging demo.
- SQLite is fine for this scale (single demo instance); note in the README that a production version would move to PostgreSQL + PostGIS for real geospatial querying at scale.
- Keep the scoring weights in `scoring.py` as named constants (not magic numbers) so judges can see and question the reasoning transparently — this matters more for hackathon evaluation than raw accuracy.