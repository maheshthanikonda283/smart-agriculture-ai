from datetime import datetime
from sqlalchemy import Column, Integer, Float, String, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()

class Farm(Base):
    __tablename__ = "farms"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    location = Column(String(100), default="Salinas Valley, CA")
    total_acres = Column(Float, default=24.8)
    created_at = Column(DateTime, default=datetime.utcnow)

    fields = relationship("Field", back_populates="farm", cascade="all, delete-orphan")
    irrigation_zones = relationship("IrrigationZone", back_populates="farm", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="farm", cascade="all, delete-orphan")
    insights = relationship("AIInsight", back_populates="farm", cascade="all, delete-orphan")

class Field(Base):
    __tablename__ = "fields"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    name = Column(String(100), nullable=False)
    zone_code = Column(String(20), default="ZONE-A")
    crop_name = Column(String(50), default="Heirloom Tomato")
    crop_stage = Column(String(50), default="Vegetative Flowering")
    soil_type = Column(String(50), default="Loamy Silt")
    area_acres = Column(Float, default=3.2)
    health_score = Column(Float, default=92.0)
    soil_moisture = Column(Float, default=42.5)
    soil_temp = Column(Float, default=21.4)
    soil_ph = Column(Float, default=6.6)
    ndvi = Column(Float, default=0.78)
    status = Column(String(20), default="Healthy") # Healthy, Moderate Stress, Needs Attention, Critical
    planting_date = Column(String(30), default="2026-09-15")
    harvest_date = Column(String(30), default="2026-12-20")
    estimated_yield_tons = Column(Float, default=14.5)
    svg_coords = Column(String(200), default="50,40,180,120") # x,y,width,height or polygon

    farm = relationship("Farm", back_populates="fields")
    sensors = relationship("Sensor", back_populates="field")
    irrigation_zone = relationship("IrrigationZone", back_populates="field", uselist=False)

class Sensor(Base):
    __tablename__ = "sensors"

    id = Column(Integer, primary_key=True, index=True)
    sensor_code = Column(String(30), unique=True, index=True)
    name = Column(String(100), nullable=False)
    sensor_type = Column(String(40), default="Soil Moisture") # Moisture, Temperature, pH, NPK, Weather, Light
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=True)
    current_reading = Column(Float, default=42.0)
    unit = Column(String(20), default="%")
    min_safe = Column(Float, default=30.0)
    max_safe = Column(Float, default=60.0)
    status = Column(String(20), default="Normal") # Normal, Warning, Critical, Offline
    battery_pct = Column(Integer, default=95)
    signal_strength = Column(String(20), default="Excellent")
    last_updated = Column(DateTime, default=datetime.utcnow)

    field = relationship("Field", back_populates="sensors")
    readings = relationship("SensorReading", back_populates="sensor", cascade="all, delete-orphan")

class SensorReading(Base):
    __tablename__ = "sensor_readings"

    id = Column(Integer, primary_key=True, index=True)
    sensor_id = Column(Integer, ForeignKey("sensors.id"), nullable=False)
    value = Column(Float, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

    sensor = relationship("Sensor", back_populates="readings")

class IrrigationZone(Base):
    __tablename__ = "irrigation_zones"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=True)
    name = Column(String(100), nullable=False)
    code = Column(String(20), default="ZONE-A")
    status = Column(String(20), default="Idle") # Active, Idle, Scheduled, Paused
    is_auto = Column(Boolean, default=True)
    moisture_threshold = Column(Float, default=35.0)
    duration_minutes = Column(Integer, default=25)
    elapsed_minutes = Column(Integer, default=0)
    water_usage_l = Column(Float, default=1240.0)
    last_irrigated = Column(String(50), default="Today at 05:30 AM")
    next_scheduled = Column(String(50), default="Tomorrow at 06:00 AM")
    pump_active = Column(Boolean, default=False)
    pump_flow_rate_lpm = Column(Float, default=24.5) # liters per min

    farm = relationship("Farm", back_populates="irrigation_zones")
    field = relationship("Field", back_populates="irrigation_zone")

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=True)
    sensor_id = Column(Integer, ForeignKey("sensors.id"), nullable=True)
    alert_type = Column(String(50), default="Low Soil Moisture")
    severity = Column(String(20), default="Warning") # Critical, Warning, Info
    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=False)
    status = Column(String(20), default="Active") # Active, Acknowledged, Resolved, Snoozed
    timestamp = Column(DateTime, default=datetime.utcnow)
    acknowledged_at = Column(DateTime, nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    snoozed_until = Column(DateTime, nullable=True)

    farm = relationship("Farm", back_populates="alerts")

class AIInsight(Base):
    __tablename__ = "ai_insights"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=True)
    title = Column(String(150), nullable=False)
    explanation = Column(Text, nullable=False)
    priority = Column(String(20), default="Medium") # Critical, High, Medium, Low
    category = Column(String(40), default="Irrigation") # Irrigation, Crop Stress, Weather, Sensor, Pest
    action_label = Column(String(80), default="Optimize Irrigation")
    action_type = Column(String(50), default="TRIGGER_IRRIGATION")
    action_payload = Column(String(200), default="{}")
    is_applied = Column(Boolean, default=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

    farm = relationship("Farm", back_populates="insights")

class FarmSetting(Base):
    __tablename__ = "farm_settings"

    key = Column(String(50), primary_key=True)
    value = Column(String(200), nullable=False)
