from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta
import os
import uuid

from database import get_db
from models import SatelliteImage, Spill
from schemas import UserOut # Use generic models since we don't have image schemas yet
from integrations.copernicus_client import CopernicusClient
from services.detection import SpillDetectionService

router = APIRouter(prefix="/images", tags=["images"])
copernicus = CopernicusClient()
detector = SpillDetectionService()

UPLOAD_DIR = "backend/data/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_image(file: UploadFile = File(...), db: Session = Depends(get_db)):
    file_ext = os.path.splitext(file.filename)[1]
    file_name = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, file_name)

    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    # Save to DB
    img = SatelliteImage(
        source="upload",
        file_path=file_path,
        capture_time=datetime.utcnow()
    )
    db.add(img)
    db.commit()
    db.refresh(img)

    # Trigger detection automatically
    spills_data, mask_path = detector.process_image(file_path)
    for s in spills_data:
        spill = Spill(
            image_id=img.id,
            detected_lat=s["lat"],
            detected_lon=s["lon"],
            detected_time=img.capture_time,
            area_km2=s["area_km2"],
            confidence=s["confidence"],
            mask_path=mask_path
        )
        db.add(spill)

    db.commit()

    return {"image_id": img.id, "spills_detected": len(spills_data)}

@router.get("/fetch/{bbox}")
async def fetch_copernicus_image(
    bbox: str,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db)
):
    # Expecting bbox as "min_lon,min_lat,max_lon,max_lat"
    try:
        coords = [float(x) for x in bbox.split(",")]
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid bbox format")

    # Default date range to last 30 days if not provided
    if not start_date or not end_date:
        end_dt = datetime.utcnow()
        start_dt = end_dt - timedelta(days=30)
        start_date = start_dt.strftime("%Y-%m-%d")
        end_date = end_dt.strftime("%Y-%m-%d")

    scenes = copernicus.search_scenes(coords, (start_date, end_date))
    if not scenes:
        raise HTTPException(status_code=404, detail="No scenes found for this area and date range")

    scene = scenes[0]
    file_path = copernicus.download_scene(scene["id"], "backend/data/scenes")

    img = SatelliteImage(
        source="sentinel-1",
        file_path=file_path,
        capture_time=datetime.fromisoformat(scene["capture_time"].replace("Z", "+00:00")),
        bbox_min_lon=coords[0],
        bbox_min_lat=coords[1],
        bbox_max_lon=coords[2],
        bbox_max_lat=coords[3]
    )
    db.add(img)
    db.commit()
    db.refresh(img)

    return {"image_id": img.id, "file_path": file_path}
