import numpy as np
from typing import Dict, List, Tuple
from datetime import datetime, timedelta
from ..integrations.weather_client import WeatherClient

class DriftModel:
    """
    Implements a simplified Lagrangian Backward Drift model.
    Estimated Origin = Current Position - Sum(Total Velocity * dt)
    """
    def __init__(self, wind_alpha: float = 0.03):
        self.weather_client = WeatherClient()
        self.wind_alpha = wind_alpha # Windage factor for oil spills

    def _get_wind_vector(self, speed: float, direction_deg: float) -> Tuple[float, float]:
        """
        Converts wind speed and direction (degrees) to u, v vectors.
        Direction is 'from' which the wind blows.
        """
        rad = np.radians(direction_deg)
        # Wind vector is the direction the wind is blowing TO
        u = -speed * np.sin(rad)
        v = -speed * np.cos(rad)
        return u, v

    def simulate_backward(self, spill_lat: float, spill_lon: float, detected_time: datetime, hours_back: int = 48) -> Dict:
        """
        Performs backward simulation to estimate the origin of the spill.
        """
        curr_lat = spill_lat
        curr_lon = spill_lon

        # Get wind data for the window
        start_date = (detected_time - timedelta(hours=hours_back)).strftime('%Y-%m-%d')
        end_date = detected_time.strftime('%Y-%m-%d')
        wind_data = self.weather_client.get_historical_wind(spill_lat, spill_lon, start_date, end_date)

        # Simplified Current (for demo, using a constant North-East current)
        u_current = 0.1 # m/s
        v_current = 0.1 # m/s

        total_dx = 0
        total_dy = 0

        # Backward iteration
        for hour in range(hours_back, 0, -1):
            # Get wind for this specific hour (approximate)
            # In real implementation, we'd match the exact timestamp
            wind = wind_data[0] if wind_data else {"wind_speed": 5.0, "wind_direction": 225}
            u_wind, v_wind = self._get_wind_vector(wind["wind_speed"], wind["wind_direction"])

            # Total velocity (m/s)
            u_total = u_current + self.wind_alpha * u_wind
            v_total = v_current + self.wind_alpha * v_wind

            # Distance moved in 1 hour (meters)
            dx = u_total * 3600
            dy = v_total * 3600

            # For backward simulation, we subtract the movement
            total_dx -= dx
            total_dy -= dy

        # Convert meters to degrees (approx)
        # 1 deg lat approx 111km
        origin_lat = curr_lat - (total_dy / 111000)
        origin_lon = curr_lon - (total_dx / (111000 * np.cos(np.radians(curr_lat))))

        return {
            "origin_lat": origin_lat,
            "origin_lon": origin_lon,
            "origin_time_earliest": detected_time - timedelta(hours=hours_back),
            "origin_time_latest": detected_time,
            "probability_radius_km": 15.0 # Simplified static radius
        }
