import os
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from .database import SessionLocal, engine, Base
from .models import User, SatelliteImage, Spill, DriftEstimate, Vessel, AISPosition, SuspectScore

def seed_db():
    # Ensure tables are created
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        print("Seeding database...")

        # 1. Create a demo user
        if not db.query(User).first():
            user = User(username="demo_user", email="demo@example.com", password_hash="hashed_password")
            db.add(user)

        # 2. Create some vessels
        vessels_data = [
            {"mmsi": "123456789", "name": "The Oil Titan", "is_dark": False},
            {"mmsi": "987654321", "name": "Shadow Voyager", "is_dark": True},
            {"mmsi": "555666777", "name": "Sea Breeze", "is_dark": False},
        ]
        vessels = []
        for vd in vessels_data:
            v = Vessel(mmsi=vd["mmsi"], name=vd["name"], is_dark_vessel=vd["is_dark"])
            db.add(v)
            vessels.append(v)
        db.commit()

        # 3. Create a "Golden Case" Spill
        # Image
        img = SatelliteImage(
            source="sentinel-1",
            file_path="backend/data/mock_scenes/golden_case_1.tif",
            capture_time=datetime.utcnow() - timedelta(days=2),
            bbox_min_lat=42.0, bbox_min_lon=-71.5,
            bbox_max_lat=43.0, bbox_max_lon=-70.5
        )
        db.add(img)
        db.commit()
        db.refresh(img)

        # Spill
        spill = Spill(
            image_id=img.id,
            detected_lat=42.36,
            detected_lon=-71.05,
            detected_time=img.capture_time,
            area_km2=12.5,
            confidence=0.92,
            status="investigating"
        )
        db.add(spill)
        db.commit()
        db.refresh(spill)

        # Drift Estimate
        drift = DriftEstimate(
            spill_id=spill.id,
            origin_lat=42.40,
            origin_lon=-71.10,
            origin_time_earliest=img.capture_time - timedelta(hours=48),
            origin_time_latest=img.capture_time,
            probability_radius_km=10.0
        )
        db.add(drift)

        # Suspect Ranking (Golden Case)
        # Shadow Voyager (Dark Vessel) is the prime suspect
        score1 = SuspectScore(
            spill_id=spill.id,
            vessel_id=vessels[1].id,
            proximity_score=0.9,
            timing_score=1.0,
            ais_gap_score=1.0,
            behavior_anomaly_score=0.8,
            total_score=0.92,
            rank=1,
            evidence_summary="Detected as Dark Vessel; High proximity to origin; Significant AIS gap"
        )
        # The Oil Titan (Wrong place)
        score2 = SuspectScore(
            spill_id=spill.id,
            vessel_id=vessels[0].id,
            proximity_score=0.2,
            timing_score=0.5,
            ais_gap_score=0.0,
            behavior_anomaly_score=0.1,
            total_score=0.25,
            rank=2,
            evidence_summary="Low proximity to origin"
        )
        db.add_all([drift, score1, score2])
        db.commit()

        print("Database seeded successfully with Golden Case!")

    except Exception as e:
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
