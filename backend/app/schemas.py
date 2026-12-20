from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class FarmBase(BaseModel):
    name: str
    location: str
    total_acres: float

class FarmCreate(FarmBase):
    pass

class FarmOut(FarmBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class FieldBase(BaseModel):
    name: str
    zone_code: str
    crop_name: str
    crop_stage: str
    soil_type: str
    area_acres: float
    health_score: float
    soil_moisture: float
    soil_temp: float
    soil_ph: float
    ndvi: float
    status: str
    planting_date: str
    harvest_date: str
    estimated_yield_tons: float
    svg_coords: Optional[str] = None

class FieldCreate(FieldBase):
    farm_id: int

class FieldUpdate(BaseModel):
    name: Optional[str] = None
    crop_name: Optional[str] = None
    crop_stage: Optional[str] = None
    status: Optional[str] = None
    soil_moisture: Optional[float] = None
    health_score: Optional[float] = None

class FieldOut(FieldBase):
    id: int
    farm_id: int
    class Config:
        from_attributes = True

class SensorBase(BaseModel):
    sensor_code: str
    name: str
    sensor_type: str
    field_id: Optional[int] = None
    current_reading: float
    unit: str
    min_safe: float
    max_safe: float
    status: str
    battery_pct: int
    signal_strength: str

class SensorCreate(SensorBase):
    pass

class SensorOut(SensorBase):
    id: int
    last_updated: datetime
    class Config:
        from_attributes = True

class SensorReadingOut(BaseModel):
    id: int
    value: float
    timestamp: datetime
    class Config:
        from_attributes = True

class IrrigationZoneBase(BaseModel):
    name: str
    code: str
    status: str
    is_auto: bool
    moisture_threshold: float
    duration_minutes: int
    water_usage_l: float
    last_irrigated: str
    next_scheduled: str
    pump_active: bool

class IrrigationZoneOut(IrrigationZoneBase):
    id: int
    farm_id: int
    field_id: Optional[int]
    class Config:
        from_attributes = True

class IrrigationControlReq(BaseModel):
    zone_id: int
    action: str # "start", "stop", "toggle_auto", "schedule"
    duration_minutes: Optional[int] = None
    moisture_threshold: Optional[float] = None
    scheduled_time: Optional[str] = None

class AlertBase(BaseModel):
    farm_id: int
    field_id: Optional[int] = None
    sensor_id: Optional[int] = None
    alert_type: str
    severity: str
    title: str
    description: str
    status: str

class AlertOut(AlertBase):
    id: int
    timestamp: datetime
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    snoozed_until: Optional[datetime] = None
    field_name: Optional[str] = None
    class Config:
        from_attributes = True

class AlertActionReq(BaseModel):
    action: str # "acknowledge", "resolve", "snooze"
    snooze_minutes: Optional[int] = 30

class AIInsightOut(BaseModel):
    id: int
    farm_id: int
    field_id: Optional[int] = None
    title: str
    explanation: str
    priority: str
    category: str
    action_label: str
    action_type: str
    action_payload: str
    is_applied: bool
    timestamp: datetime
    class Config:
        from_attributes = True

class WeatherCurrent(BaseModel):
    temp: float
    feels_like: float
    humidity: int
    wind_speed: float
    rain_probability: int
    uv_index: int
    condition: str
    sunrise: str
    sunset: str
    forecast_24h: List[Dict[str, Any]]
    forecast_7d: List[Dict[str, Any]]
    alerts: List[Dict[str, Any]]
    recommendations: List[Dict[str, Any]]

class DashboardOverview(BaseModel):
    farm: FarmOut
    total_area_acres: float
    active_fields_count: int
    avg_crop_health: float
    avg_soil_moisture: float
    ambient_temp: float
    water_usage_today_l: float
    active_irrigation_count: int
    total_irrigation_zones: int
    sensors_online_count: int
    total_sensors_count: int
    sparklines: Dict[str, List[float]]
    recent_alerts: List[AlertOut]
    active_insights: List[AIInsightOut]
    system_status: str
    is_demo: bool
    timestamp: str

class DiseaseDiagnosisReq(BaseModel):
    crop_name: Optional[str] = "Tomato"
    image_base64: Optional[str] = None
    symptoms: Optional[str] = None

class DiseaseDiagnosisOut(BaseModel):
    is_demo: bool
    crop: str
    disease_name: str
    confidence_score: float
    severity: str
    symptoms_detected: List[str]
    root_cause: str
    treatment_steps: List[str]
    prevention_guidelines: List[str]
    recommended_pesticides: List[Dict[str, str]] = []
    recommended_fertilizers: List[Dict[str, str]] = []
