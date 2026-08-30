from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import SuspectScore, Spill, DriftEstimate
from services.scoring import ScoringEngine
from services.dossier_generator import DossierGenerator

router = APIRouter(prefix="/suspects", tags=["suspects"])
engine = ScoringEngine()
generator = DossierGenerator()

@router.post("/{spill_id}/rank")
def rank_suspects(spill_id: int, db: Session = Depends(get_db)):
    try:
        rankings = engine.calculate_scores(db, spill_id)
        return {"spill_id": spill_id, "rankings": rankings}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{spill_id}")
def get_suspects(spill_id: int, db: Session = Depends(get_db)):
    scores = db.query(SuspectScore).filter(SuspectScore.spill_id == spill_id).order_by(SuspectScore.rank).all()
    res = []
    for s in scores:
        vessel_name = s.vessel.name if s.vessel else f"Vessel #{s.vessel_id}"
        mmsi = s.vessel.mmsi if s.vessel else "UNKNOWN"
        is_dark = s.vessel.is_dark_vessel if s.vessel else False
        res.append({
            "rank": s.rank,
            "vessel_id": s.vessel_id,
            "vessel_name": vessel_name,
            "mmsi": mmsi,
            "is_dark": is_dark,
            "total_score": s.total_score,
            "evidence": s.evidence_summary
        })
    return res

@router.get("/{spill_id}/dossier")
def generate_dossier(spill_id: int, db: Session = Depends(get_db)):
    spill = db.query(Spill).filter(Spill.id == spill_id).first()
    estimate = db.query(DriftEstimate).filter(DriftEstimate.spill_id == spill_id).first()
    scores = db.query(SuspectScore).filter(SuspectScore.spill_id == spill_id).order_by(SuspectScore.rank).all()

    if not spill or not estimate:
        raise HTTPException(status_code=404, detail="Insufficient data for dossier")

    # Format data for the generator
    spill_data = {
        "id": spill.id,
        "lat": spill.detected_lat,
        "lon": spill.detected_lon,
        "time": spill.detected_time.strftime("%Y-%m-%d %H:%M"),
        "confidence": spill.confidence
    }

    origin_data = {
        "origin_lat": estimate.origin_lat,
        "origin_lon": estimate.origin_lon,
        "radius_km": estimate.probability_radius_km
    }

    suspects_data = [
        {
            "rank": s.rank,
            "vessel_name": s.vessel.name if s.vessel else f"Vessel #{s.vessel_id}",
            "total_score": s.total_score,
            "evidence": s.evidence_summary
        } for s in scores
    ]

    pdf_path = generator.generate_pdf(spill_data, suspects_data, origin_data)
    return FileResponse(pdf_path, media_type='application/pdf', filename=f"dossier_{spill_id}.pdf")
