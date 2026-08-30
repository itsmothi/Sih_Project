from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import Spill

router = APIRouter(prefix="/spills", tags=["spills"])

@router.get("/", response_model=None) # Using None for simplicity in demo
def list_spills(status: str = "new", db: Session = Depends(get_db)):
    spills = db.query(Spill).filter(Spill.status == status).all()
    return [
        {
            "id": s.id,
            "lat": s.detected_lat,
            "lon": s.detected_lon,
            "confidence": s.confidence,
            "status": s.status,
            "area": s.area_km2,
            "time": s.detected_time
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
        "time": spill.detected_time,
        "mask_path": spill.mask_path
    }
