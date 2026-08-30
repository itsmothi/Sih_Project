from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Spill

from services.regional_imagery import get_regional_satellite_photo

router = APIRouter(prefix="/spills", tags=["spills"])

@router.get("/", response_model=None)
def list_spills(status: str = "new", db: Session = Depends(get_db)):
    if status and status != "all":
        spills = db.query(Spill).filter(Spill.status == status).all()
    else:
        spills = db.query(Spill).all()
        
    return [
        {
            "id": s.id,
            "lat": s.detected_lat,
            "lon": s.detected_lon,
            "confidence": s.confidence,
            "status": s.status,
            "area": s.area_km2,
            "oil_type": s.oil_type_estimate or "Unclassified Crude",
            "time": s.detected_time,
            "image_url": s.image_url or get_regional_satellite_photo(s.detected_lat, s.detected_lon)
        } for s in spills
    ]

@router.get("/{spill_id}")
def get_spill_detail(spill_id: int, db: Session = Depends(get_db)):
    spill = db.query(Spill).filter(Spill.id == spill_id).first()
    if not spill:
        raise HTTPException(status_code=404, detail="Spill not found")

    return {
        "id": spill.id,
        "lat": spill.detected_lat,
        "lon": spill.detected_lon,
        "confidence": spill.confidence,
        "status": spill.status,
        "area": spill.area_km2,
        "oil_type": spill.oil_type_estimate or "Unclassified Crude",
        "time": spill.detected_time,
        "mask_path": spill.mask_path,
        "image_url": spill.image_url or get_regional_satellite_photo(spill.detected_lat, spill.detected_lon)
    }
