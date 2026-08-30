import os
from datetime import datetime, timedelta
from database import SessionLocal, engine, Base
from models import User, SatelliteImage, Spill, DriftEstimate, Vessel, AISPosition, SuspectScore

def seed_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        print("Clearing and re-seeding database with historical demo cases...")
        
        # Clear existing data
        db.query(SuspectScore).delete()
        db.query(DriftEstimate).delete()
        db.query(Spill).delete()
        db.query(SatelliteImage).delete()
        db.query(AISPosition).delete()
        db.query(Vessel).delete()
        db.query(User).delete()
        db.commit()

        # 1. Create User
        user = User(username="officer_demo", email="demo@maritime.gov", password_hash="hashed_secret")
        db.add(user)
        db.commit()

        # 2. Case 1: Deepwater Horizon (Gulf of Mexico) - Attributed
        img1 = SatelliteImage(
            source="sentinel-1",
            file_path="backend/data/mock_scenes/gulf_mexico_sentinel1.tif",
            capture_time=datetime(2026, 8, 15, 10, 30),
            bbox_min_lat=28.0, bbox_min_lon=-89.0,
            bbox_max_lat=29.5, bbox_max_lon=-87.5
        )
        db.add(img1)
        db.commit()
        db.refresh(img1)

        spill1 = Spill(
            image_id=img1.id,
            detected_lat=28.7383,
            detected_lon=-88.3667,
            detected_time=img1.capture_time,
            area_km2=142.8,
            oil_type_estimate="Heavy Crude Oil",
            confidence=0.96,
            status="attributed"
        )
        db.add(spill1)
        db.commit()
        db.refresh(spill1)

        drift1 = DriftEstimate(
            spill_id=spill1.id,
            origin_lat=28.7450,
            origin_lon=-88.3720,
            origin_time_earliest=img1.capture_time - timedelta(hours=36),
            origin_time_latest=img1.capture_time,
            probability_radius_km=12.5
        )
        db.add(drift1)

        v1_1 = Vessel(mmsi="538002482", name="M/T Transoceanic Patriot", vessel_type="Tanker", flag_country="Marshall Islands", is_dark_vessel=False)
        v1_2 = Vessel(mmsi="987654321", name="Shadow Trader (Dark Vessel)", vessel_type="Unknown Tanker", flag_country="Panama", is_dark_vessel=True)
        v1_3 = Vessel(mmsi="338123456", name="Gulf Osprey", vessel_type="Supply Vessel", flag_country="USA", is_dark_vessel=False)
        db.add_all([v1_1, v1_2, v1_3])
        db.commit()

        score1_1 = SuspectScore(
            spill_id=spill1.id, vessel_id=v1_1.id,
            proximity_score=0.95, timing_score=0.92, ais_gap_score=0.70, behavior_anomaly_score=0.88,
            cargo_type_match_score=1.0, total_score=0.94, rank=1,
            evidence_summary="Case Attributed; Course anomaly + loitering; Crude SAR footprint match"
        )
        score1_2 = SuspectScore(
            spill_id=spill1.id, vessel_id=v1_2.id,
            proximity_score=0.88, timing_score=0.85, ais_gap_score=0.95, behavior_anomaly_score=0.80,
            cargo_type_match_score=0.8, total_score=0.82, rank=2,
            evidence_summary="Detected as Dark Vessel; High proximity to origin; 6-hr AIS blackout"
        )
        score1_3 = SuspectScore(
            spill_id=spill1.id, vessel_id=v1_3.id,
            proximity_score=0.20, timing_score=0.30, ais_gap_score=0.0, behavior_anomaly_score=0.10,
            cargo_type_match_score=0.2, total_score=0.24, rank=3,
            evidence_summary="Low proximity to origin zone; Transit speed normal"
        )
        db.add_all([score1_1, score1_2, score1_3])

        # 3. Case 2: Pointe d'Esny, Mauritius (MV Wakashio Grounding & Fuel Discharge) - Closed
        img2 = SatelliteImage(
            source="sentinel-1",
            file_path="backend/data/mock_scenes/mauritius_wakashio.tif",
            capture_time=datetime(2026, 7, 28, 14, 15),
            bbox_min_lat=-21.0, bbox_min_lon=57.0,
            bbox_max_lat=-20.0, bbox_max_lon=58.5
        )
        db.add(img2)
        db.commit()
        db.refresh(img2)

        spill2 = Spill(
            image_id=img2.id,
            detected_lat=-20.4389,
            detected_lon=57.7451,
            detected_time=img2.capture_time,
            area_km2=34.5,
            oil_type_estimate="Heavy Fuel Oil (VLSFO)",
            confidence=0.95,
            status="closed"
        )
        db.add(spill2)
        db.commit()
        db.refresh(spill2)

        drift2 = DriftEstimate(
            spill_id=spill2.id,
            origin_lat=-20.4420,
            origin_lon=57.7490,
            origin_time_earliest=img2.capture_time - timedelta(hours=24),
            origin_time_latest=img2.capture_time,
            probability_radius_km=8.0
        )
        db.add(drift2)

        v2_1 = Vessel(mmsi="372142000", name="MV Ocean Wakashio", vessel_type="Bulk Carrier", flag_country="Panama", is_dark_vessel=False)
        v2_2 = Vessel(mmsi="563098123", name="Southern Sentinel", vessel_type="Cargo", flag_country="Singapore", is_dark_vessel=False)
        db.add_all([v2_1, v2_2])
        db.commit()

        score2_1 = SuspectScore(
            spill_id=spill2.id, vessel_id=v2_1.id,
            proximity_score=0.98, timing_score=0.96, ais_gap_score=0.85, behavior_anomaly_score=0.95,
            cargo_type_match_score=0.9, total_score=0.96, rank=1,
            evidence_summary="Closed Case - Attributed; Unscheduled reef approach; Hull breach fuel leak"
        )
        score2_2 = SuspectScore(
            spill_id=spill2.id, vessel_id=v2_2.id,
            proximity_score=0.12, timing_score=0.20, ais_gap_score=0.0, behavior_anomaly_score=0.05,
            cargo_type_match_score=0.1, total_score=0.15, rank=2,
            evidence_summary="Passing offshore transit; Clear of spill plume"
        )
        db.add_all([score2_1, score2_2])

        # 4. Case 3: Malacca Strait "Ghost Mariner" Illegal Night Discharge - Investigating
        img3 = SatelliteImage(
            source="sentinel-1",
            file_path="backend/data/mock_scenes/malacca_ghost_tanker.tif",
            capture_time=datetime(2026, 8, 27, 3, 45),
            bbox_min_lat=2.0, bbox_min_lon=101.0,
            bbox_max_lat=3.0, bbox_max_lon=102.5
        )
        db.add(img3)
        db.commit()
        db.refresh(img3)

        spill3 = Spill(
            image_id=img3.id,
            detected_lat=2.5000,
            detected_lon=101.5000,
            detected_time=img3.capture_time,
            area_km2=22.4,
            oil_type_estimate="Sludge & Bilge Washout",
            confidence=0.89,
            status="investigating"
        )
        db.add(spill3)
        db.commit()
        db.refresh(spill3)

        drift3 = DriftEstimate(
            spill_id=spill3.id,
            origin_lat=2.5120,
            origin_lon=101.5150,
            origin_time_earliest=img3.capture_time - timedelta(hours=18),
            origin_time_latest=img3.capture_time,
            probability_radius_km=15.0
        )
        db.add(drift3)

        v3_1 = Vessel(mmsi="000000000", name="Ghost Mariner (Dark Vessel)", vessel_type="Unflagged Tanker", flag_country="Unknown", is_dark_vessel=True)
        v3_2 = Vessel(mmsi="566432100", name="M/T Malacca Pioneer", vessel_type="Chemical Tanker", flag_country="Malaysia", is_dark_vessel=False)
        v3_3 = Vessel(mmsi="525001122", name="Island Runner", vessel_type="Container Ship", flag_country="Indonesia", is_dark_vessel=False)
        db.add_all([v3_1, v3_2, v3_3])
        db.commit()

        score3_1 = SuspectScore(
            spill_id=spill3.id, vessel_id=v3_1.id,
            proximity_score=0.96, timing_score=0.94, ais_gap_score=1.0, behavior_anomaly_score=0.90,
            cargo_type_match_score=0.9, total_score=0.92, rank=1,
            evidence_summary="SAR-detected ship blob without AIS broadcast; Illegal night discharge"
        )
        score3_2 = SuspectScore(
            spill_id=spill3.id, vessel_id=v3_2.id,
            proximity_score=0.75, timing_score=0.80, ais_gap_score=0.85, behavior_anomaly_score=0.65,
            cargo_type_match_score=0.7, total_score=0.78, rank=2,
            evidence_summary="3.5-hr AIS blackout during night window; Medium proximity"
        )
        score3_3 = SuspectScore(
            spill_id=spill3.id, vessel_id=v3_3.id,
            proximity_score=0.25, timing_score=0.30, ais_gap_score=0.0, behavior_anomaly_score=0.10,
            cargo_type_match_score=0.1, total_score=0.21, rank=3,
            evidence_summary="High-speed commercial lane transit; Unlikely suspect"
        )
        db.add_all([score3_1, score3_2, score3_3])

        # 5. Case 4: North Sea Forties Sector Discharges - New
        img4 = SatelliteImage(
            source="sentinel-1",
            file_path="backend/data/mock_scenes/north_sea_forties.tif",
            capture_time=datetime(2026, 8, 29, 8, 20),
            bbox_min_lat=56.0, bbox_min_lon=2.5,
            bbox_max_lat=57.2, bbox_max_lon=4.0
        )
        db.add(img4)
        db.commit()
        db.refresh(img4)

        spill4 = Spill(
            image_id=img4.id,
            detected_lat=56.5000,
            detected_lon=3.2000,
            detected_time=img4.capture_time,
            area_km2=12.1,
            oil_type_estimate="Light Crude Sheen",
            confidence=0.91,
            status="new"
        )
        db.add(spill4)
        db.commit()
        db.refresh(spill4)

        drift4 = DriftEstimate(
            spill_id=spill4.id,
            origin_lat=56.5080,
            origin_lon=3.2110,
            origin_time_earliest=img4.capture_time - timedelta(hours=12),
            origin_time_latest=img4.capture_time,
            probability_radius_km=9.2
        )
        db.add(drift4)

        v4_1 = Vessel(mmsi="257123000", name="M/T Viking Seeker", vessel_type="Crude Oil Tanker", flag_country="Norway", is_dark_vessel=False)
        v4_2 = Vessel(mmsi="258456000", name="Nordic Sentinel", vessel_type="Offshore Support", flag_country="Denmark", is_dark_vessel=False)
        db.add_all([v4_1, v4_2])
        db.commit()

        score4_1 = SuspectScore(
            spill_id=spill4.id, vessel_id=v4_1.id,
            proximity_score=0.90, timing_score=0.88, ais_gap_score=0.60, behavior_anomaly_score=0.85,
            cargo_type_match_score=0.9, total_score=0.88, rank=1,
            evidence_summary="Abrupt speed drop near origin; Crude tanker cargo match"
        )
        score4_2 = SuspectScore(
            spill_id=spill4.id, vessel_id=v4_2.id,
            proximity_score=0.40, timing_score=0.45, ais_gap_score=0.0, behavior_anomaly_score=0.20,
            cargo_type_match_score=0.3, total_score=0.35, rank=2,
            evidence_summary="Platform supply run; Low probability"
        )
        db.add_all([score4_1, score4_2])

        # 6. Case 5: Peruvian Coast (Ventanilla / Refined Oil Spill) - Investigating
        img5 = SatelliteImage(
            source="sentinel-2",
            file_path="backend/data/mock_scenes/peru_ventanilla.tif",
            capture_time=datetime(2026, 8, 20, 16, 50),
            bbox_min_lat=-12.2, bbox_min_lon=-77.5,
            bbox_max_lat=-11.5, bbox_max_lon=-76.8
        )
        db.add(img5)
        db.commit()
        db.refresh(img5)

        spill5 = Spill(
            image_id=img5.id,
            detected_lat=-11.8667,
            detected_lon=-77.1500,
            detected_time=img5.capture_time,
            area_km2=18.7,
            oil_type_estimate="Medium Crude Oil",
            confidence=0.93,
            status="investigating"
        )
        db.add(spill5)
        db.commit()
        db.refresh(spill5)

        drift5 = DriftEstimate(
            spill_id=spill5.id,
            origin_lat=-11.8710,
            origin_lon=-77.1550,
            origin_time_earliest=img5.capture_time - timedelta(hours=20),
            origin_time_latest=img5.capture_time,
            probability_radius_km=11.0
        )
        db.add(drift5)

        v5_1 = Vessel(mmsi="247265800", name="Mare Doricum II", vessel_type="Suezmax Tanker", flag_country="Italy", is_dark_vessel=False)
        v5_2 = Vessel(mmsi="735009988", name="Pacific Sentinel (Dark Tanker)", vessel_type="Product Tanker", flag_country="Liberia", is_dark_vessel=True)
        db.add_all([v5_1, v5_2])
        db.commit()

        score5_1 = SuspectScore(
            spill_id=spill5.id, vessel_id=v5_1.id,
            proximity_score=0.94, timing_score=0.90, ais_gap_score=0.75, behavior_anomaly_score=0.88,
            cargo_type_match_score=0.95, total_score=0.91, rank=1,
            evidence_summary="Suezmax Tanker offloading anomaly; Wave-action displacement"
        )
        score5_2 = SuspectScore(
            spill_id=spill5.id, vessel_id=v5_2.id,
            proximity_score=0.78, timing_score=0.75, ais_gap_score=0.90, behavior_anomaly_score=0.70,
            cargo_type_match_score=0.60, total_score=0.75, rank=2,
            evidence_summary="4-hr AIS broadcast blackout; Intersected drift zone"
        )
        db.add_all([score5_1, score5_2])

        db.commit()
        print("Database successfully seeded with 5 historical & demo cases!")

    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
