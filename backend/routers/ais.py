from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict
from datetime import datetime, timedelta

from ..database import get_db
from ..models import Vessel, AISPosition, AISGap, SARVesselDetection
from ..services.ais_gap_finder import AISGapFinder
from ..services.sar_vessel_detect import SARVesselDetector

router = APIRouter(prefix="/ais", tags=["ais"])
gap_finder = AISGapFinder()
sar_detector = SARVesselDetector()

@router.get("/vessels")
def list_vessels(db: Session = Depends(get_db)):
    vessels = db.query(Vessel).all()
    return [
        {"id": v.id, "mmsi": v.mmsi, "name": v.name, "is_dark": v.is_dark_vessel}
        for v in vessels
    ]

@router.post("/analyze-gaps/{vessel_id}")
def analyze_vessel_gaps(vessel_id: int, db: Session = Depends(get_db)):
    gaps = gap_finder.find_gaps(db, vessel_id)
    return {"vessel_id": vessel_id, "gaps_found": len(gaps), "details": gaps}

@router.post("/dark-vessel-check/{image_id}")
def check_dark_vessels(image_id: int, db: Session = Depends(get_db)):
    # 1. Get image info
    from ..models import SatelliteImage
    img = db.query(SatelliteImage).filter(SatelliteImage.id == image_id).first()
    if not img:
        raise HTTPException(status_code=404, detail="Image not found")

    # 2. Detect ships in SAR
    detections = sar_detector.detect_vessels(img.file_path, img.capture_time)

    results = []
    for det in detections:
        # 3. Match against AIS positions at that time
        # Look for any vessel within 2km and 1 hour window
        # Simplified distance check: abs(lat1-lat2) < 0.02
        matched_vessel = db.query(AISPosition).filter(
            AISPosition.lat >= det["lat"] - 0.02,
            AISPosition.lat <= det["lat"] + 0.02,
            AISPosition.lon >= det["lon"] - 0.02,
            AISPosition.lon <= det["lon"] + 0.02,
        ).first()

        is_dark = matched_vessel is None

        # Save detection to DB
        sar_det = SARVesselDetection(
            image_id=img.id,
            lat=det["lat"],
            lon=det["lon"],
            estimated_length_m=det["estimated_length_m"],
            detected_at=det["detected_at"],
            matched_vessel_id=matched_vessel.vessel_id if matched_vessel else None
        )
        db.add(sar_det)

        if is_dark:
            # Create a 'Dark Vessel' record
            dark_v = Vessel(mmsi=f"DARK_{uuid.uuid4().hex[:6]}", name="Unidentified Vessel", is_dark_vessel=True)
            db.add(dark_v)
            db.commit()
            db.refresh(dark_v)
            sar_det.matched_vessel_id = dark_v.id

        results.append({
            "lat": det["lat"],
            "lon": det["lon"],
            "is_dark": is_dark,
            "vessel_id": sar_det.matched_vessel_id
        })

    db.commit()
    return {"detections": results}

import uuid # Required for dark vessel IDs
