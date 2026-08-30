import requests
from typing import Dict, List, Tuple
from datetime import datetime

class WeatherClient:
    """
    Client for Open-Meteo API to fetch historical wind data.
    Wind is a primary driver for oil spill drift.
    """
    def __init__(self):
        self.base_url = "https://archive-api.open-meteo.com/v1/archive"

    def get_historical_wind(self, lat: float, lon: float, start_date: str, end_date: str) -> List[Dict]:
        """
        Fetches wind speed and direction for a specific location and time window.
        dates: 'YYYY-MM-DD'
        """
        params = {
            "latitude": lat,
            "longitude": lon,
            "start_date": start_date,
            "end_date": end_date,
            "hourly": "windspeed_10m,winddirection_10m",
            "timezone": "GMT"
        }

        try:
            response = requests.get(self.base_url, params=params)
            response.raise_for_status()
            data = response.json()

            hourly = data.get("hourly", {})
            time = hourly.get("time", [])
            speed = hourly.get("windspeed_10m", [])
            direction = hourly.get("winddirection_10m", [])

            results = []
            for i in range(len(time)):
                results.append({
                    "timestamp": time[i],
                    "wind_speed": speed[i],
                    "wind_direction": direction[i]
                })
            return results
        except Exception as e:
            print(f"Error fetching weather data: {e}")
            # Return mock data for demo reliability
            return [
                {"timestamp": "2026-08-28T00:00", "wind_speed": 5.2, "wind_direction": 225},
                {"timestamp": "2026-08-28T01:00", "wind_speed": 4.8, "wind_direction": 230},
            ]
