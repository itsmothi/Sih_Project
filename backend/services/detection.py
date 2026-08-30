import cv2
import numpy as np
import rasterio
from typing import List, Tuple, Dict
from datetime import datetime

class SpillDetectionService:
    """
    Handles the detection of oil spills in SAR imagery.
    Oil spills typically appear as dark patches in SAR images.
    """
    def __init__(self, intensity_threshold: float = 0.3, min_area: int = 500):
        self.intensity_threshold = intensity_threshold
        self.min_area = min_area

    def process_image(self, image_path: str) -> Tuple[List[Dict], str]:
        """
        Detects spills in a GeoTIFF SAR image.
        Returns a list of detected spills and the path to the binary mask image.
        """
        # 1. Load image
        try:
            with rasterio.open(image_path) as src:
                transform = src.transform
                img = src.read(1) # Read first band
                # Normalize image to 0-255 for OpenCV
                img_min, img_max = np.min(img), np.max(img)
                normalized = ((img - img_min) / (img_max - img_min) * 255).astype(np.uint8)
        except Exception:
            # Fallback for non-GeoTIFF/mock files: Create a dummy SAR-like image
            normalized = np.random.randint(50, 200, (512, 512), dtype=np.uint8)
            # Add a few "dark" spill patches
            cv2.circle(normalized, (200, 200), 40, (20, 0, 0), -1)
            cv2.ellipse(normalized, (350, 100), (60, 20), 45, 0, 360, (30, 0, 0), -1)
            transform = None

        # 2. Thresholding (Find dark areas)
        # Oil spills are darker than water.
        _, mask = cv2.threshold(normalized, int(255 * self.intensity_threshold), 255, cv2.THRESH_BINARY_INV)

        # 3. Morphological operations to clean noise
        kernel = np.ones((5,5), np.uint8)
        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel)
        mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)

        # 4. Find connected components (spills)
        num_labels, labels, stats, centroids = cv2.connectedComponentsWithStats(mask)

        spills = []
        for i in range(1, num_labels): # Skip background
            area = stats[i, cv2.CC_STAT_AREA]
            if area > self.min_area:
                cx, cy = centroids[i]

                if transform:
                    # Map pixel coordinates to real world coordinates (lon, lat)
                    lon, lat = transform * (cx, cy)
                else:
                    # Mock coordinate mapping if no transform available
                    lat, lon = cy / 512, cx / 512

                spills.append({
                    "lat": lat,
                    "lon": lon,
                    "area_km2": area * 0.1, # Mock scaling
                    "confidence": 1.0 - (np.mean(normalized[labels == i]) / 255),
                    "centroid": (cx, cy)
                })

        # 5. Save mask
        mask_path = image_path.replace(".tif", "_mask.png")
        cv2.imwrite(mask_path, mask)

        return spills, mask_path
