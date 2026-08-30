from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class SatelliteImage(Base):
    __tablename__ = "satellite_images"
    id = Column(Integer, primary_key=True, index=True)
    source = Column(String, nullable=False) # 'sentinel-1', 'sentinel-2', 'upload'
    file_path = Column(String, nullable=False)
    capture_time = Column(DateTime(timezone=True), nullable=False)
    bbox_min_lat = Column(Float)
    bbox_min_lon = Column(Float)
    bbox_max_lat = Column(Float)
    bbox_max_lon = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    spills = relationship("Spill", back_populates="image")

class Spill(Base):
    __tablename__ = "spills"
    id = Column(Integer, primary_key=True, index=True)
    image_id = Column(Integer, ForeignKey("satellite_images.id"))
    detected_lat = Column(Float, nullable=False)
    detected_lon = Column(Float, nullable=False)
    detected_time = Column(DateTime(timezone=True), nullable=False)
    area_km2 = Column(Float)
    oil_type_estimate = Column(String) # 'sheen','emulsion','thick_slick'
    confidence = Column(Float)
    status = Column(String, default="new") # new / investigating / attributed / closed
    mask_path = Column(String)
    image_url = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    image = relationship("SatelliteImage", back_populates="spills")
    drift_estimates = relationship("DriftEstimate", back_populates="spill")
    suspect_scores = relationship("SuspectScore", back_populates="spill")
    dossiers = relationship("Dossier", back_populates="spill")

class DriftEstimate(Base):
    __tablename__ = "drift_estimates"
    id = Column(Integer, primary_key=True, index=True)
    spill_id = Column(Integer, ForeignKey("spills.id"))
    origin_lat = Column(Float)
    origin_lon = Column(Float)
    origin_time_earliest = Column(DateTime(timezone=True))
    origin_time_latest = Column(DateTime(timezone=True))
    probability_radius_km = Column(Float)
    model_used = Column(String, default="lagrangian_backward")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    spill = relationship("Spill", back_populates="drift_estimates")

class Vessel(Base):
    __tablename__ = "vessels"
    id = Column(Integer, primary_key=True, index=True)
    mmsi = Column(String, index=True)
    name = Column(String)
    vessel_type = Column(String)
    flag_country = Column(String)
    is_dark_vessel = Column(Boolean, default=False)

    positions = relationship("AISPosition", back_populates="vessel")
    gaps = relationship("AISGap", back_populates="vessel")
    suspect_scores = relationship("SuspectScore", back_populates="vessel")

class AISPosition(Base):
    __tablename__ = "ais_positions"
    id = Column(Integer, primary_key=True, index=True)
    vessel_id = Column(Integer, ForeignKey("vessels.id"))
    lat = Column(Float, nullable=False)
    lon = Column(Float, nullable=False)
    speed_knots = Column(Float)
    heading = Column(Float)
    timestamp = Column(DateTime(timezone=True), nullable=False)

    vessel = relationship("Vessel", back_populates="positions")

class AISGap(Base):
    __tablename__ = "ais_gaps"
    id = Column(Integer, primary_key=True, index=True)
    vessel_id = Column(Integer, ForeignKey("vessels.id"))
    gap_start = Column(DateTime(timezone=True), nullable=False)
    gap_end = Column(DateTime(timezone=True), nullable=False)
    last_known_lat = Column(Float)
    last_known_lon = Column(Float)
    resumed_lat = Column(Float)
    resumed_lon = Column(Float)

    vessel = relationship("Vessel", back_populates="gaps")

class SARVesselDetection(Base):
    __tablename__ = "sar_vessel_detections"
    id = Column(Integer, primary_key=True, index=True)
    image_id = Column(Integer, ForeignKey("satellite_images.id"))
    lat = Column(Float)
    lon = Column(Float)
    estimated_length_m = Column(Float)
    estimated_heading = Column(Float)
    matched_vessel_id = Column(Integer, ForeignKey("vessels.id"))
    detected_at = Column(DateTime(timezone=True), nullable=False)

class SuspectScore(Base):
    __tablename__ = "suspect_scores"
    id = Column(Integer, primary_key=True, index=True)
    spill_id = Column(Integer, ForeignKey("spills.id"))
    vessel_id = Column(Integer, ForeignKey("vessels.id"))
    proximity_score = Column(Float)
    timing_score = Column(Float)
    ais_gap_score = Column(Float)
    behavior_anomaly_score = Column(Float)
    cargo_type_match_score = Column(Float)
    total_score = Column(Float, nullable=False)
    rank = Column(Integer)
    evidence_summary = Column(String) # JSON string
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    spill = relationship("Spill", back_populates="suspect_scores")
    vessel = relationship("Vessel", back_populates="suspect_scores")

class Dossier(Base):
    __tablename__ = "dossiers"
    id = Column(Integer, primary_key=True, index=True)
    spill_id = Column(Integer, ForeignKey("spills.id"))
    file_path = Column(String, nullable=False)
    generated_at = Column(DateTime(timezone=True), server_default=func.now())

    spill = relationship("Spill", back_populates="dossiers")
