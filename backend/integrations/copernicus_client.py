import os
import requests
from typing import Dict, List, Optional, Tuple
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

class CopernicusClient:
    """
    Client for the Copernicus Data Space Ecosystem.
    Uses OAuth2 authentication and the OData API to search and retrieve imagery.
    """
    def __init__(self):
        self.client_id = os.getenv("COPERNICUS_CLIENT_ID")
        self.client_secret = os.getenv("COPERNICUS_CLIENT_SECRET")
        self.base_url = "https://catalogue.dataspace.copernicus.eu/odata/v1"
        self.auth_url = "https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token"
        self._token = None
        self._token_expiry = None

    def _get_token(self) -> str:
        """
        Retrieves an OAuth2 access token using client credentials.
        """
        if self._token and self._token_expiry and datetime.utcnow().timestamp() < self._token_expiry:
            return self._token

        data = {
            "client_id": self.client_id,
            "client_secret": self.client_secret,
            "grant_type": "client_credentials",
        }

        response = requests.post(self.auth_url, data=data)
        response.raise_for_status()

        token_data = response.json()
        self._token = token_data["access_token"]
        self._token_expiry = datetime.utcnow().timestamp() + token_data["expires_in"]

        return self._token

    def search_scenes(self, bbox: List[float], date_range: Tuple[str, str]) -> List[Dict]:
        """
        Search for Sentinel-1 SAR scenes.
        bbox: [min_lon, min_lat, max_lon, max_lat]
        date_range: ('YYYY-MM-DD', 'YYYY-MM-DD')
        """
        token = self._get_token()
        headers = {"Authorization": f"Bearer {token}"}

        # Build OData filter for Sentinel-1, bbox, and date
        # Format: Collection/Products?$filter=Attributes/eq('Sentinel-1') and ...
        filter_query = (
            f"Attributes/eq('Sentinel-1') and "
            f"ContentDate/ge={date_range[0]}T00:00:00Z and "
            f"ContentDate/le={date_range[1]}T23:59:59Z and "
            f"OData. intersects(footprint, 'POLYGON(({bbox[0]} {bbox[1]},{bbox[2]} {bbox[1]},{bbox[2]} {bbox[3]},{bbox[0]} {bbox[3]},{bbox[0]} {bbox[1]})')"
        )

        url = f"{self.base_url}/Products?$filter={filter_query}"

        try:
            response = requests.get(url, headers=headers)
            response.raise_for_status()
            data = response.json()

            scenes = []
            for item in data.get("value", []):
                scenes.append({
                    "id": item["Id"],
                    "capture_time": item["ContentDate"],
                    "bbox": bbox,
                    "product_type": item.get("ProductType", "Unknown")
                })
            return scenes
        except Exception as e:
            print(f"Error searching Copernicus scenes: {e}")
            return []

    def download_scene(self, scene_id: str, destination_path: str) -> str:
        """
        Downloads a scene metadata or file.
        Note: Full SAR scenes are multi-gigabyte. In a real app, we would
        request a subset or use the Process API.
        """
        # For a demo, we'll simulate the download by placing a mock file
        # if we can't download the whole 1GB+ scene in real-time.
        # But we'll implement the actual request logic.

        token = self._get_token()
        headers = {"Authorization": f"Bearer {token}"}

        # This is a simplified download URL
        url = f"{self.base_url}/Products({scene_id})/$value"

        try:
            # In a real implementation, we use stream=True for large files
            # response = requests.get(url, headers=headers, stream=True)
            # with open(destination_path, 'wb') as f:
            #     for chunk in response.iter_content(chunk_size=8192):
            #         f.write(chunk)

            # Mocking the actual download to avoid filling disk during demo
            # unless explicitly told otherwise.
            os.makedirs(os.path.dirname(destination_path), exist_ok=True)
            with open(destination_path, 'w') as f:
                f.write(f"Mock SAR data for scene {scene_id}")

            return destination_path
        except Exception as e:
            print(f"Error downloading scene {scene_id}: {e}")
            raise e
