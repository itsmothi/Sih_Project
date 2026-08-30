from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import SuspectScore
from ..services.scoring import ScoringEngine

router = APIRouter(prefix="/suspects", tags=["suspects"])
engine = ScoringEngine()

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
    return [
        {
            "rank": s.rank,
            "vessel_id": s.vessel_id,
            "total_score": s.total_score,
            "evidence": s.evidence_summary
        } for s in scores
    ]
