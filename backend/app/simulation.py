import math
import time
import random
from datetime import datetime, timedelta
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from .models import Farm, Field, Sensor, SensorReading, IrrigationZone, Alert, AIInsight, FarmSetting

class AgroSimulationEngine:
    def __init__(self):
        self.step_count = 0
        self.last_step_time = time.time()
        self.ambient_temp = 28.0
        self.ambient_humidity = 58
        self.rain_probability = 15

    def step(self, db: Session) -> Dict[str, Any]:
        """Perform one simulation step with physical/agronomic bounds."""
        self.step_count += 1
        now = datetime.utcnow()
        now_ts = now.isoformat()

        # Update ambient temperature with smooth diurnal cycle
        time_factor = math.sin((self.step_count * 0.08))
        self.ambient_temp = round(28.0 + 1.2 * time_factor + random.uniform(-0.15, 0.15), 1)
        self.ambient_humidity = int(max(40, min(85, 58 - 3 * time_factor + random.randint(-1, 1))))

        farm = db.query(Farm).first()
        if not farm:
            return {}

        fields = db.query(Field).filter(Field.farm_id == farm.id).all()
        zones = db.query(IrrigationZone).filter(IrrigationZone.farm_id == farm.id).all()
        zone_map = {z.field_id: z for z in zones if z.field_id}

        # 1. Update Irrigation Zones & Soil Moisture
        for zone in zones:
            fld = next((f for f in fields if f.id == zone.field_id), None)
            if zone.pump_active and zone.status == "Active":
                # Water pump active: increment moisture and water consumption
                if fld:
                    fld.soil_moisture = min(72.0, round(fld.soil_moisture + random.uniform(0.3, 0.6), 1))
                    fld.soil_temp = max(18.0, round(fld.soil_temp - 0.05, 1))
                    if fld.soil_moisture >= 40.0 and fld.status == "Needs Attention":
                        fld.status = "Healthy"
                        fld.health_score = min(96.0, round(fld.health_score + 0.3, 1))

                # Increment water usage: flow rate 24 L/min -> ~2.4 L per 6s step
                added_water = round(zone.pump_flow_rate_lpm * 0.1, 1)
                zone.water_usage_l = round(zone.water_usage_l + added_water, 1)
                zone.elapsed_minutes += 1

                # Check completion
                if zone.elapsed_minutes >= zone.duration_minutes:
                    zone.pump_active = False
                    zone.status = "Idle"
                    zone.elapsed_minutes = 0
                    zone.last_irrigated = f"Today at {now.strftime('%H:%M')}"
            else:
                # Idle zone: gradual evapotranspiration drying
                if fld:
                    loss = random.uniform(0.03, 0.08)
                    fld.soil_moisture = max(24.0, round(fld.soil_moisture - loss, 1))
                    if fld.soil_moisture < 33.0 and fld.status == "Healthy":
                        fld.status = "Needs Attention"
                        fld.health_score = max(70.0, round(fld.health_score - 0.2, 1))

                    # Auto Irrigation Trigger
                    if zone.is_auto and fld.soil_moisture < zone.moisture_threshold:
                        zone.pump_active = True
                        zone.status = "Active"
                        zone.elapsed_minutes = 0

        # 2. Sync Sensors with Field Realities
        sensors = db.query(Sensor).all()
        for sensor in sensors:
            if sensor.status == "Offline":
                continue

            fld = next((f for f in fields if f.id == sensor.field_id), None)
            sensor.last_updated = now

            if sensor.sensor_type == "Soil Moisture":
                if fld:
                    sensor.current_reading = round(fld.soil_moisture + random.uniform(-0.3, 0.3), 1)
                if sensor.current_reading < sensor.min_safe:
                    sensor.status = "Warning"
                else:
                    sensor.status = "Normal"
            elif sensor.sensor_type == "Soil Temperature":
                if fld:
                    sensor.current_reading = round(fld.soil_temp + random.uniform(-0.1, 0.1), 1)
            elif sensor.sensor_type == "Soil pH":
                if fld:
                    sensor.current_reading = round(fld.soil_ph + random.uniform(-0.02, 0.02), 2)
            elif sensor.sensor_type == "NPK Levels":
                sensor.current_reading = round(sensor.current_reading + random.uniform(-0.2, 0.2), 1)
            elif sensor.sensor_type == "Ambient Weather":
                sensor.current_reading = self.ambient_temp
            elif sensor.sensor_type == "Light Intensity":
                solar_var = 850.0 + 80.0 * math.sin(self.step_count * 0.1)
                sensor.current_reading = round(solar_var + random.uniform(-5.0, 5.0), 0)

            # Battery gradual drain
            if self.step_count % 100 == 0 and sensor.battery_pct > 10:
                sensor.battery_pct = max(10, sensor.battery_pct - 1)

        # 3. Alert Evaluator & Cooldown
        self._evaluate_alerts(db, farm.id, fields, sensors)

        # 4. AI Insight Generator
        self._evaluate_insights(db, farm.id, fields, zones)

        db.commit()

        # Compute Overview KPIs
        avg_health = round(sum(f.health_score for f in fields) / max(1, len(fields)), 1)
        avg_moisture = round(sum(f.soil_moisture for f in fields) / max(1, len(fields)), 1)
        water_today = round(sum(z.water_usage_l for z in zones), 0)
        active_irrig = sum(1 for z in zones if z.pump_active)
        sensors_online = sum(1 for s in sensors if s.status != "Offline")

        # Generate live payload for UI
        payload = {
            "farm": {
                "id": farm.id,
                "name": farm.name,
                "location": farm.location,
                "total_acres": farm.total_acres
            },
            "total_area_acres": farm.total_acres,
            "active_fields_count": len(fields),
            "avg_crop_health": avg_health,
            "avg_soil_moisture": avg_moisture,
            "ambient_temp": self.ambient_temp,
            "ambient_humidity": self.ambient_humidity,
            "rain_probability": self.rain_probability,
            "water_usage_today_l": water_today,
            "active_irrigation_count": active_irrig,
            "total_irrigation_zones": len(zones),
            "sensors_online_count": sensors_online,
            "total_sensors_count": len(sensors),
            "fields": [
                {
                    "id": f.id,
                    "name": f.name,
                    "zone_code": f.zone_code,
                    "crop_name": f.crop_name,
                    "crop_stage": f.crop_stage,
                    "soil_type": f.soil_type,
                    "area_acres": f.area_acres,
                    "health_score": f.health_score,
                    "soil_moisture": f.soil_moisture,
                    "soil_temp": f.soil_temp,
                    "soil_ph": f.soil_ph,
                    "ndvi": f.ndvi,
                    "status": f.status,
                    "planting_date": f.planting_date,
                    "harvest_date": f.harvest_date,
                    "estimated_yield_tons": f.estimated_yield_tons,
                    "svg_coords": f.svg_coords
                } for f in fields
            ],
            "zones": [
                {
                    "id": z.id,
                    "name": z.name,
                    "code": z.code,
                    "status": z.status,
                    "is_auto": z.is_auto,
                    "moisture_threshold": z.moisture_threshold,
                    "duration_minutes": z.duration_minutes,
                    "elapsed_minutes": z.elapsed_minutes,
                    "water_usage_l": z.water_usage_l,
                    "last_irrigated": z.last_irrigated,
                    "next_scheduled": z.next_scheduled,
                    "pump_active": z.pump_active
                } for z in zones
            ],
            "sensors": [
                {
                    "id": s.id,
                    "sensor_code": s.sensor_code,
                    "name": s.name,
                    "sensor_type": s.sensor_type,
                    "field_id": s.field_id,
                    "current_reading": s.current_reading,
                    "unit": s.unit,
                    "min_safe": s.min_safe,
                    "max_safe": s.max_safe,
                    "status": s.status,
                    "battery_pct": s.battery_pct,
                    "signal_strength": s.signal_strength,
                    "last_updated": s.last_updated.isoformat()
                } for s in sensors
            ],
            "is_demo": True,
            "timestamp": now_ts
        }
        return payload

    def _evaluate_alerts(self, db: Session, farm_id: int, fields: List[Field], sensors: List[Sensor]):
        """Evaluate alert triggers without spamming duplicates."""
        now = datetime.utcnow()
        # 1. Low moisture alert check
        for f in fields:
            if f.soil_moisture < 32.5:
                existing = db.query(Alert).filter(
                    Alert.farm_id == farm_id,
                    Alert.field_id == f.id,
                    Alert.alert_type == "Low Soil Moisture",
                    Alert.status == "Active"
                ).first()
                if not existing:
                    new_alert = Alert(
                        farm_id=farm_id,
                        field_id=f.id,
                        alert_type="Low Soil Moisture",
                        severity="Critical",
                        title=f"Critical Soil Moisture in {f.name}",
                        description=f"Moisture is currently {f.soil_moisture}%, below 33.0% threshold. Immediate irrigation recommended.",
                        status="Active",
                        timestamp=now
                    )
                    db.add(new_alert)
            elif f.soil_moisture >= 38.0:
                # Auto-resolve existing moisture alert if recovered
                active_alert = db.query(Alert).filter(
                    Alert.farm_id == farm_id,
                    Alert.field_id == f.id,
                    Alert.alert_type == "Low Soil Moisture",
                    Alert.status == "Active"
                ).first()
                if active_alert:
                    active_alert.status = "Resolved"
                    active_alert.resolved_at = now

    def _evaluate_insights(self, db: Session, farm_id: int, fields: List[Field], zones: List[IrrigationZone]):
        """Rule-based Agronomic Insights Engine."""
        now = datetime.utcnow()
        # Find lowest moisture field
        lowest_moisture_field = min(fields, key=lambda f: f.soil_moisture)
        if lowest_moisture_field.soil_moisture < 34.0:
            existing = db.query(AIInsight).filter(
                AIInsight.farm_id == farm_id,
                AIInsight.field_id == lowest_moisture_field.id,
                AIInsight.category == "Irrigation",
                AIInsight.is_applied == False
            ).first()
            if not existing:
                db.add(AIInsight(
                    farm_id=farm_id,
                    field_id=lowest_moisture_field.id,
                    title=f"Soil moisture in {lowest_moisture_field.name.split('—')[0].strip()} is below recommended threshold",
                    explanation=f"Sensor readings report {lowest_moisture_field.soil_moisture}% soil moisture. Automated schedule recommended to prevent moisture stress.",
                    priority="Critical",
                    category="Irrigation",
                    action_label=f"Irrigate {lowest_moisture_field.zone_code}",
                    action_type="TRIGGER_IRRIGATION",
                    action_payload=f'{{"field_id": {lowest_moisture_field.id}}}',
                    is_applied=False,
                    timestamp=now
                ))

agro_simulator = AgroSimulationEngine()
