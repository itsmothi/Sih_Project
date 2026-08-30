from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from ..database import get_db
from ..models import Spill, DriftEstimate
from ..services.drift_model import DriftModel

router = APIRouter(prefix="/drift", tags=["drift"])
drift_service = DriftModel()

@router.post("/{spill_id}/simulate")
def simulate_spill_drift(spill_id: int, db: Session = Depends(get_db)):
    spill = db.query(Spill).filter(Spill.id == spill_id).first()
    if not spill:
        raise HTTPException(status_code=404, detail="Spill not found")

    # Run simulation
    result = drift_service.simulate_backward(
        spill.detected_lat,
        spill.detected_lon,
        spill.detected_time
    )

    # Save result
    estimate = DriftEstimate(
        spill_id=spill.id,
        origin_lat=result["origin_lat"],
        origin_lon=result["origin_lon"],
        origin_time_earliest=result["origin_time_earliest"],
        origin_time_latest=result["origin_time_latest"],
        probability_radius_km=result["probability_radius_km"]
    )
    db.add(estimate)
    db.commit()
    db.refresh(estimate)

    return {
        "spill_id": spill.id,
        "origin_lat": estimate.origin_lat,
        "origin_lon": estimate.origin_lon,
        "radius_km": estimate.probability_radius_km
    }

@router.get("/{spill_id}/estimate")
def get_drift_estimate(spill_id: int, db: Session = Depends(get_db)):
    estimate = db.query(DriftEstimate).filter(DriftEstimate.spill_id == spill_id).first()
    if not estimate:
        raise HTTPException(status_code=404, detail="No drift estimate found for this spill")

    return {
        "origin_lat": estimate.origin_lat,
        "origin_lon": estimate.origin_lon,
        "radius_km": estimate.probability_radius_km,
        "earliest": estimate.origin_time_earliest,
        "latest": estimate.origin_time_latest
    }
