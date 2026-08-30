import asyncio
import json
import websockets
from typing import List, Dict, Any
from datetime import datetime, timedelta
from ..database import SessionLocal
from ..models import Vessel, AISPosition

class AISStreamClient:
    """
    Client for aisstream.io to pull real-time AIS data.
    For demo purposes, it includes a mock mode to populate the DB with consistent data.
    """
    def __init__(self, api_key: str = None):
        self.api_key = api_key
        self.url = "wss://stream.aisstream.io/v0"

    async def stream_ais_data(self, bounding_box: List[float]):
        """
        Connects to AISstream and pipes messages into the database.
        bounding_box: [min_lat, min_lon, max_lat, max_lon]
        """
        # In a real implementation, we would connect to the websocket:
        # async with websockets.connect(self.url) as websocket:
        #     await websocket.send(json.dumps({"APIKey": self.api_key, "Boundingboxes": [bounding_box]}))
        #     ...

        # Mock implementation for demo stability
        print("Starting mock AIS stream...")
        mock_data = [
            {"mmsi": "235000123", "name": "Ocean Giant", "lat": 42.37, "lon": -71.06, "speed": 12.5, "heading": 180},
            {"mmsi": "456000456", "name": "Sleek Voyager", "lat": 42.35, "lon": -71.08, "speed": 10.1, "heading": 90},
            {"mmsi": "789000789", "name": "North Star", "lat": 42.38, "lon": -71.04, "speed": 8.4, "heading": 270},
        ]

        db = SessionLocal()
        try:
            for msg in mock_data:
                # Upsert vessel
                vessel = db.query(Vessel).filter(Vessel.mmsi == msg["mmsi"]).first()
                if not vessel:
                    vessel = Vessel(mmsi=msg["mmsi"], name=msg["name"])
                    db.add(vessel)
                    db.commit()
                    db.refresh(vessel)

                # Add position
                pos = AISPosition(
                    vessel_id=vessel.id,
                    lat=msg["lat"],
                    lon=msg["lon"],
                    speed_knots=msg["speed"],
                    heading=msg["heading"],
                    timestamp=datetime.utcnow()
                )
                db.add(pos)
            db.commit()
        finally:
            db.close()
        print("Mock AIS data ingested.")

    def populate_demo_data(self):
        """Populates DB with AIS data and intentional gaps for demo."""
        db = SessionLocal()
        try:
            # Create a vessel with a gap
            v = Vessel(mmsi="GAP_VESSEL_1", name="Ghost Ship", is_dark_vessel=False)
            db.add(v)
            db.commit()
            db.refresh(v)

            # Positions before gap
            t0 = datetime.utcnow() - timedelta(hours=10)
            db.add(AISPosition(vessel_id=v.id, lat=42.36, lon=-71.05, timestamp=t0))
            db.add(AISPosition(vessel_id=v.id, lat=42.37, lon=-71.06, timestamp=t0 + timedelta(hours=1)))

            # GAP of 5 hours (T+2 to T+7)

            # Positions after gap
            db.add(AISPosition(vessel_id=v.id, lat=42.39, lon=-71.07, timestamp=t0 + timedelta(hours=8)))

            db.commit()
        finally:
            db.close()
