from typing import List, Dict
from sqlalchemy.orm import Session
from datetime import timedelta
from ..models import Vessel, AISPosition, AISGap

class AISGapFinder:
    """
    Analyzes vessel track history to identify gaps in AIS transmissions.
    """
    def __init__(self, gap_threshold_hours: int = 2):
        self.gap_threshold = timedelta(hours=gap_threshold_hours)

    def find_gaps(self, db: Session, vessel_id: int) -> List[Dict]:
        """
        Scans AIS positions for a vessel and flags gaps exceeding the threshold.
        """
        positions = db.query(AISPosition).filter(
            AISPosition.vessel_id == vessel_id
        ).order_by(AISPosition.timestamp.asc()).all()

        if len(positions) < 2:
            return []

        gaps = []
        for i in range(len(positions) - 1):
            p1 = positions[i]
            p2 = positions[i+1]
            time_diff = p2.timestamp - p1.timestamp

            if time_diff > self.gap_threshold:
                gap = AISGap(
                    vessel_id=vessel_id,
                    gap_start=p1.timestamp,
                    gap_end=p2.timestamp,
                    last_known_lat=p1.lat,
                    last_known_lon=p1.lon,
                    resumed_lat=p2.lat,
                    resumed_lon=p2.lon
                )
                db.add(gap)
                gaps.append({
                    "start": p1.timestamp,
                    "end": p2.timestamp,
                    "duration_hours": time_diff.total_seconds() / 3600
                })

        db.commit()
        return gaps
