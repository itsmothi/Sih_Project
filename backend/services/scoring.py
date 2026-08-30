from typing import List, Dict, Any
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from geopy.distance import geodesic

from ..models import Vessel, AISPosition, AISGap, Spill, DriftEstimate, SuspectScore

class ScoringEngine:
    """
    Bayesian-inspired weighted scoring for ship attribution.
    Scores ships based on their likelihood of being the source of a spill.
    """
    def __init__(self):
        # Weights for different evidence types
        self.WEIGHTS = {
            "proximity": 0.4,
            "timing": 0.3,
            "ais_gap": 0.2,
            "behavior": 0.1
        }

    def calculate_scores(self, db: Session, spill_id: int) -> List[Dict]:
        """
        Ranks all vessels in the area based on evidence.
        """
        spill = db.query(Spill).filter(Spill.id == spill_id).first()
        estimate = db.query(DriftEstimate).filter(DriftEstimate.spill_id == spill_id).first()

        if not spill or not estimate:
            return []

        # Get all vessels that were in the general area
        # In a real app, we'd use a geospatial query. Here we take all for demo.
        vessels = db.query(Vessel).all()

        rankings = []
        for v in vessels:
            # 1. Proximity Score (0-1)
            # How close did the vessel get to the estimated origin?
            prox_score = self._calc_proximity_score(db, v, estimate)

            # 2. Timing Score (0-1)
            # Was the vessel in the area during the estimated spill window?
            time_score = self._calc_timing_score(db, v, estimate)

            # 3. AIS Gap Score (0-1)
            # Did the vessel have a gap during the critical window?
            gap_score = self._calc_gap_score(db, v, estimate)

            # 4. Behavior Score (0-1)
            # Anomalies like loitering or sudden speed changes
            beh_score = self._calc_behavior_score(db, v, estimate)

            # Weighted Total
            total_score = (
                prox_score * self.WEIGHTS["proximity"] +
                time_score * self.WEIGHTS["timing"] +
                gap_score * self.WEIGHTS["ais_gap"] +
                beh_score * self.WEIGHTS["behavior"]
            )

            # Evidence Summary
            evidence = []
            if prox_score > 0.7: evidence.append("High proximity to origin")
            if gap_score > 0.5: evidence.append("Suspicious AIS gap")
            if v.is_dark_vessel: evidence.append("Detected as Dark Vessel")

            rankings.append({
                "vessel_id": v.id,
                "vessel_name": v.name,
                "total_score": total_score,
                "breakdown": {
                    "proximity": prox_score,
                    "timing": time_score,
                    "gap": gap_score,
                    "behavior": beh_score
                },
                "evidence": evidence
            })

        # Sort by score descending
        rankings.sort(key=lambda x: x["total_score"], reverse=True)

        # Save to DB
        for idx, r in enumerate(rankings):
            score_entry = SuspectScore(
                spill_id=spill.id,
                vessel_id=r["vessel_id"],
                proximity_score=r["breakdown"]["proximity"],
                timing_score=r["breakdown"]["timing"],
                ais_gap_score=r["breakdown"]["gap"],
                behavior_anomaly_score=r["breakdown"]["behavior"],
                total_score=r["total_score"],
                rank=idx + 1,
                evidence_summary="; ".join(r["evidence"])
            )
            db.add(score_entry)

        db.commit()
        return rankings

    def _calc_proximity_score(self, db: Session, vessel: Vessel, estimate: DriftEstimate) -> float:
        # Find closest position to origin
        positions = db.query(AISPosition).filter(AISPosition.vessel_id == vessel.id).all()
        if not positions: return 0.0

        min_dist = min([geodesic((p.lat, p.lon), (estimate.origin_lat, estimate.origin_lon)).km for p in positions])

        # Score decays with distance. 1.0 at 0km, 0.0 at 50km
        return max(0.0, 1.0 - (min_dist / 50.0))

    def _calc_timing_score(self, db: Session, vessel: Vessel, estimate: DriftEstimate) -> float:
        # Check if vessel was present between earliest and latest origin time
        pos_in_window = db.query(AISPosition).filter(
            AISPosition.vessel_id == vessel.id,
            AISPosition.timestamp >= estimate.origin_time_earliest,
            AISPosition.timestamp <= estimate.origin_time_latest
        ).count()

        return 1.0 if pos_in_window > 0 else 0.0

    def _calc_gap_score(self, db: Session, vessel: Vessel, estimate: DriftEstimate) -> float:
        # Look for gaps overlapping the origin window
        from ..models import AISGap
        gaps = db.query(AISGap).filter(
            AISGap.vessel_id == vessel.id,
            AISGap.gap_start <= estimate.origin_time_latest,
            AISGap.gap_end >= estimate.origin_time_earliest
        ).all()

        return 1.0 if len(gaps) > 0 else 0.0

    def _calc_behavior_score(self, db: Session, vessel: Vessel, estimate: DriftEstimate) -> float:
        # Detect loitering (low speed, high time in small area)
        positions = db.query(AISPosition).filter(
            AISPosition.vessel_id == vessel.id,
            AISPosition.timestamp >= estimate.origin_time_earliest,
            AISPosition.timestamp <= estimate.origin_time_latest
        ).all()

        if len(positions) < 3: return 0.0

        avg_speed = sum([p.speed_knots or 0 for p in positions]) / len(positions)
        return 1.0 if avg_speed < 2.0 else 0.0
