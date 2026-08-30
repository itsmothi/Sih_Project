import os
import requests
from typing import Dict, Optional
from datetime import datetime

class CopernicusClient:
    """
    Client for the Copernicus Data Space Ecosystem.
    In a real scenario, this would use OAuth2 and the OData API.
    For demo purposes, it supports reading local 'mock' scenes.
    """
    def __init__(self, client_id: Optional[str] = None, client_secret: Optional[str] = None):
        self.client_id = client_id
        self.client_secret = client_secret
        self.base_url = "https://catalogue.dataspace.copernicus.eu/odata/v1"

    def search_scenes(self, bbox: list, date_range: tuple) -> list:
        """
        Search for Sentinel-1 SAR scenes.
        bbox: [min_lon, min_lat, max_lon, max_lat]
        date_range: (start_date, end_date)
        """
        # Mock implementation: return a few hardcoded scene IDs
        return [
            {"id": "S1_2026_08_01_A", "capture_time": "2026-08-01T10:00:00Z", "bbox": bbox},
            {"id": "S1_2026_08_15_B", "capture_time": "2026-08-15T12:00:00Z", "bbox": bbox},
        ]

    def download_scene(self, scene_id: str, destination_path: str) -> str:
        """
        Downloads a scene to the local filesystem.
        """
        # Mock implementation: Copy a local dummy tif if it exists, or create a placeholder
        mock_path = os.path.join("backend/data/mock_scenes", f"{scene_id}.tif")
        if os.path.exists(mock_path):
            return mock_path

        # In a real app, we would do: requests.get(api_url, stream=True)
        # For now, we'll just return the mock path and assume the file is there
        return mock_path
