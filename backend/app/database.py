import os
from datetime import datetime, timedelta
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from .models import Base, Farm, Field, Sensor, SensorReading, IrrigationZone, Alert, AIInsight, FarmSetting

if os.environ.get("VERCEL"):
    DATABASE_URL = "sqlite:////tmp/smart_farming.db"
else:
    DATABASE_URL = "sqlite:///./smart_farming.db"

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def seed_data(db):
    if db.query(Farm).first() is not None:
        return # Already seeded

    # 1. Primary Farm
    farm = Farm(
        name="Verdant Crest Precision Farm",
        location="Salinas Valley, CA — Sector 4G",
        total_acres=24.8,
        created_at=datetime.utcnow() - timedelta(days=90)
    )
    farm2 = Farm(
        name="Highland Organic Research Agro",
        location="Willamette Valley, OR",
        total_acres=18.4,
        created_at=datetime.utcnow() - timedelta(days=60)
    )
    db.add_all([farm, farm2])
    db.commit()
    db.refresh(farm)
    db.refresh(farm2)

    # 2. Fields (Mango + Multi-Crop Precision Sectors)
    fields_data = [
        {
            "farm_id": farm.id,
            "name": "North Field — Heirloom Tomato",
            "zone_code": "ZONE-A",
            "crop_name": "Heirloom Tomato",
            "crop_stage": "Early Fruiting",
            "soil_type": "Clay Loam",
            "area_acres": 4.2,
            "health_score": 94.0,
            "soil_moisture": 43.5,
            "soil_temp": 22.1,
            "soil_ph": 6.5,
            "ndvi": 0.82,
            "status": "Healthy",
            "planting_date": "2026-08-10",
            "harvest_date": "2026-12-18",
            "estimated_yield_tons": 18.5,
            "svg_coords": "30,30,220,130"
        },
        {
            "farm_id": farm.id,
            "name": "Greenhouse Alpha — Bell Pepper",
            "zone_code": "ZONE-B",
            "crop_name": "Bell Pepper",
            "crop_stage": "Flowering & Pollination",
            "soil_type": "Perlite Peat Mix",
            "area_acres": 2.1,
            "health_score": 96.5,
            "soil_moisture": 48.0,
            "soil_temp": 23.4,
            "soil_ph": 6.4,
            "ndvi": 0.88,
            "status": "Healthy",
            "planting_date": "2026-09-01",
            "harvest_date": "2026-12-30",
            "estimated_yield_tons": 12.0,
            "svg_coords": "280,30,210,130"
        },
        {
            "farm_id": farm.id,
            "name": "Tomato Field B2 — Roma Tomatoes",
            "zone_code": "ZONE-C",
            "crop_name": "Roma Tomato",
            "crop_stage": "Vegetative Growth",
            "soil_type": "Sandy Loam",
            "area_acres": 3.8,
            "health_score": 78.5,
            "soil_moisture": 31.8, # below threshold, triggering alert
            "soil_temp": 24.8,
            "soil_ph": 6.8,
            "ndvi": 0.69,
            "status": "Needs Attention",
            "planting_date": "2026-09-18",
            "harvest_date": "2027-01-10",
            "estimated_yield_tons": 15.2,
            "svg_coords": "520,30,230,130"
        },
        {
            "farm_id": farm.id,
            "name": "Golden Wheat Field — Hard Red Winter",
            "zone_code": "ZONE-D",
            "crop_name": "Hard Red Wheat",
            "crop_stage": "Tillering Stage",
            "soil_type": "Silt Loam",
            "area_acres": 5.4,
            "health_score": 91.0,
            "soil_moisture": 41.2,
            "soil_temp": 19.8,
            "soil_ph": 6.7,
            "ndvi": 0.76,
            "status": "Healthy",
            "planting_date": "2026-10-02",
            "harvest_date": "2027-03-25",
            "estimated_yield_tons": 24.0,
            "svg_coords": "30,190,220,140"
        },
        {
            "farm_id": farm.id,
            "name": "Maize Sector 3 — Sweet Corn",
            "zone_code": "ZONE-E",
            "crop_name": "Sweet Corn",
            "crop_stage": "Tasseling & Silking",
            "soil_type": "Rich Loam",
            "area_acres": 3.6,
            "health_score": 88.0,
            "soil_moisture": 39.5,
            "soil_temp": 22.8,
            "soil_ph": 6.5,
            "ndvi": 0.79,
            "status": "Healthy",
            "planting_date": "2026-08-20",
            "harvest_date": "2026-12-12",
            "estimated_yield_tons": 16.8,
            "svg_coords": "280,190,210,140"
        },
        {
            "farm_id": farm.id,
            "name": "Berry Orchards — Driscoll Strawberries",
            "zone_code": "ZONE-F",
            "crop_name": "Strawberries",
            "crop_stage": "Ripening & Harvesting",
            "soil_type": "Acidic Loam",
            "area_acres": 2.2,
            "health_score": 95.0,
            "soil_moisture": 45.2,
            "soil_temp": 20.6,
            "soil_ph": 5.8,
            "ndvi": 0.85,
            "status": "Healthy",
            "planting_date": "2026-07-15",
            "harvest_date": "2026-12-05",
            "estimated_yield_tons": 9.4,
            "svg_coords": "520,190,230,140"
        },
        {
            "farm_id": farm.id,
            "name": "Soy Plot 4 — High Yield Soybean",
            "zone_code": "ZONE-G",
            "crop_name": "Soybean",
            "crop_stage": "Pod Development",
            "soil_type": "Loam",
            "area_acres": 2.5,
            "health_score": 83.0,
            "soil_moisture": 37.0,
            "soil_temp": 23.1,
            "soil_ph": 6.6,
            "ndvi": 0.72,
            "status": "Moderate Stress",
            "planting_date": "2026-08-28",
            "harvest_date": "2027-01-05",
            "estimated_yield_tons": 8.0,
            "svg_coords": "30,360,220,130"
        },
        {
            "farm_id": farm.id,
            "name": "Sunset Vineyard — Pinot Noir",
            "zone_code": "ZONE-H",
            "crop_name": "Wine Grape",
            "crop_stage": "Post-Harvest Senescence",
            "soil_type": "Gravelly Loam",
            "area_acres": 1.0,
            "health_score": 90.0,
            "soil_moisture": 40.0,
            "soil_temp": 19.2,
            "soil_ph": 6.9,
            "ndvi": 0.74,
            "status": "Healthy",
            "planting_date": "2024-04-10",
            "harvest_date": "2026-10-30",
            "estimated_yield_tons": 5.2,
            "svg_coords": "280,360,210,130"
        },
        {
            "farm_id": farm.id,
            "name": "Mango Orchard — Banganapalle Mango",
            "zone_code": "ZONE-I",
            "crop_name": "Banganapalle Mango",
            "crop_stage": "Early Fruiting & Panicle Set",
            "soil_type": "Red Sandy Loam",
            "area_acres": 3.4,
            "health_score": 95.5,
            "soil_moisture": 44.0,
            "soil_temp": 22.6,
            "soil_ph": 6.5,
            "ndvi": 0.86,
            "status": "Healthy",
            "planting_date": "2024-07-10",
            "harvest_date": "2027-04-18",
            "estimated_yield_tons": 16.5,
            "svg_coords": "520,360,230,130"
        },
        {
            "farm_id": farm.id,
            "name": "Peanut Plot — Kadiri Groundnut",
            "zone_code": "ZONE-J",
            "crop_name": "Peanut",
            "crop_stage": "Pegging & Pod Maturation",
            "soil_type": "Loose Sandy Loam",
            "area_acres": 3.1,
            "health_score": 92.5,
            "soil_moisture": 41.5,
            "soil_temp": 23.0,
            "soil_ph": 6.3,
            "ndvi": 0.80,
            "status": "Healthy",
            "planting_date": "2026-09-05",
            "harvest_date": "2027-01-15",
            "estimated_yield_tons": 7.8,
            "svg_coords": "30,510,720,90"
        }
    ]

    field_objs = []
    for f in fields_data:
        obj = Field(**f)
        db.add(obj)
        field_objs.append(obj)
    db.commit()
    for obj in field_objs:
        db.refresh(obj)

    # 3. Irrigation Zones
    irr_zones = [
        IrrigationZone(
            farm_id=farm.id,
            field_id=field_objs[0].id,
            name="Zone A — North Field",
            code="ZONE-A",
            status="Active",
            is_auto=True,
            moisture_threshold=36.0,
            duration_minutes=30,
            elapsed_minutes=12,
            water_usage_l=480.0,
            last_irrigated="Today at 05:30 AM",
            next_scheduled="Today at 18:00 PM",
            pump_active=True,
            pump_flow_rate_lpm=24.0
        ),
        IrrigationZone(
            farm_id=farm.id,
            field_id=field_objs[1].id,
            name="Zone B — Greenhouse",
            code="ZONE-B",
            status="Idle",
            is_auto=True,
            moisture_threshold=42.0,
            duration_minutes=20,
            elapsed_minutes=0,
            water_usage_l=260.0,
            last_irrigated="Today at 06:15 AM",
            next_scheduled="Tomorrow at 06:00 AM",
            pump_active=False,
            pump_flow_rate_lpm=18.0
        ),
        IrrigationZone(
            farm_id=farm.id,
            field_id=field_objs[2].id,
            name="Zone C — Tomato Field",
            code="ZONE-C",
            status="Idle", # Low moisture!
            is_auto=False, # Manual control mode
            moisture_threshold=35.0,
            duration_minutes=35,
            elapsed_minutes=0,
            water_usage_l=190.0,
            last_irrigated="Yesterday at 17:00 PM",
            next_scheduled="Pending Manual Start",
            pump_active=False,
            pump_flow_rate_lpm=26.0
        ),
        IrrigationZone(
            farm_id=farm.id,
            field_id=field_objs[3].id,
            name="Zone D — Wheat Field",
            code="ZONE-D",
            status="Scheduled",
            is_auto=True,
            moisture_threshold=34.0,
            duration_minutes=45,
            elapsed_minutes=0,
            water_usage_l=310.0,
            last_irrigated="2 days ago",
            next_scheduled="Tonight at 21:00 PM",
            pump_active=False,
            pump_flow_rate_lpm=32.0
        )
    ]
    db.add_all(irr_zones)
    db.commit()

    # 4. Sensors (20 total: 18 Online/Normal/Warning, 2 Offline to match "18/20 online")
    sensor_templates = [
        ("SM-01", "Soil Moisture Probe Alpha", "Soil Moisture", field_objs[0].id, 43.5, "%", 30.0, 60.0, "Normal", 96, "Excellent"),
        ("SM-02", "Soil Moisture Probe Beta", "Soil Moisture", field_objs[1].id, 48.0, "%", 35.0, 65.0, "Normal", 92, "Excellent"),
        ("SM-03", "Soil Moisture Probe Gamma", "Soil Moisture", field_objs[2].id, 31.8, "%", 35.0, 60.0, "Warning", 88, "Good"),
        ("SM-04", "Soil Moisture Probe Delta", "Soil Moisture", field_objs[3].id, 41.2, "%", 30.0, 60.0, "Normal", 94, "Excellent"),
        ("SM-05", "Soil Moisture Probe Epsilon", "Soil Moisture", field_objs[4].id, 39.5, "%", 30.0, 60.0, "Normal", 89, "Good"),
        ("SM-06", "Soil Moisture Probe Zeta", "Soil Moisture", field_objs[5].id, 45.2, "%", 35.0, 65.0, "Normal", 97, "Excellent"),
        ("SM-07", "Soil Moisture Probe Eta", "Soil Moisture", field_objs[6].id, 37.0, "%", 30.0, 60.0, "Normal", 84, "Good"),
        ("SM-08", "Soil Moisture Probe Theta", "Soil Moisture", field_objs[7].id, 40.0, "%", 30.0, 60.0, "Normal", 91, "Good"),

        ("ST-01", "Soil Temp Transducer N1", "Soil Temperature", field_objs[0].id, 22.1, "°C", 14.0, 28.0, "Normal", 93, "Excellent"),
        ("ST-02", "Greenhouse Root Temp", "Soil Temperature", field_objs[1].id, 23.4, "°C", 16.0, 30.0, "Normal", 98, "Excellent"),
        ("ST-03", "Tomato B2 Soil Temp", "Soil Temperature", field_objs[2].id, 24.8, "°C", 14.0, 28.0, "Normal", 89, "Good"),
        ("ST-04", "Wheat Root Thermal Sensor", "Soil Temperature", field_objs[3].id, 19.8, "°C", 12.0, 26.0, "Normal", 90, "Good"),

        ("SPH-01", "Electrochemical pH Probe 1", "Soil pH", field_objs[0].id, 6.5, "pH", 5.8, 7.2, "Normal", 87, "Good"),
        ("SPH-02", "Greenhouse Substrate pH", "Soil pH", field_objs[1].id, 6.4, "pH", 5.5, 7.0, "Normal", 95, "Excellent"),
        ("SPH-03", "Berry Orchard pH Probe", "Soil pH", field_objs[5].id, 5.8, "pH", 5.2, 6.5, "Normal", 82, "Good"),

        ("NPK-01", "Optical NPK Multi-Sensor A", "NPK Levels", field_objs[0].id, 142.0, "mg/kg", 100.0, 220.0, "Normal", 91, "Good"),
        ("NPK-02", "Optical NPK Multi-Sensor B", "NPK Levels", field_objs[2].id, 115.0, "mg/kg", 100.0, 220.0, "Normal", 85, "Fair"),

        ("WS-01", "Canopy Weather Microstation", "Ambient Weather", field_objs[0].id, 28.0, "°C", 10.0, 38.0, "Normal", 99, "Excellent"),
        ("LGT-01", "PAR Solar Radiation Meter", "Light Intensity", field_objs[1].id, 860.0, "µmol/m²s", 200.0, 1400.0, "Normal", 86, "Good"),
        
        ("SM-04B", "Auxiliary Deep Moisture Probe", "Soil Moisture", field_objs[3].id, 0.0, "%", 30.0, 60.0, "Offline", 0, "No Signal"),
        ("NPK-03", "Auxiliary NPK Tester South", "NPK Levels", field_objs[6].id, 0.0, "mg/kg", 100.0, 220.0, "Offline", 0, "No Signal")
    ]

    sensor_objs = []
    for scode, sname, stype, fid, val, unit, mmin, mmax, stat, batt, sig in sensor_templates:
        s = Sensor(
            sensor_code=scode,
            name=sname,
            sensor_type=stype,
            field_id=fid,
            current_reading=val,
            unit=unit,
            min_safe=mmin,
            max_safe=mmax,
            status=stat,
            battery_pct=batt,
            signal_strength=sig,
            last_updated=datetime.utcnow() - (timedelta(hours=6) if stat == "Offline" else timedelta(seconds=20))
        )
        db.add(s)
        sensor_objs.append(s)
    db.commit()

    # Add historical sensor readings for charts
    now = datetime.utcnow()
    readings = []
    for s in sensor_objs[:8]:
        if s.status == "Offline":
            continue
        base_val = s.current_reading
        for h in range(24, 0, -1):
            offset = ((h % 5) - 2) * 0.8
            readings.append(
                SensorReading(
                    sensor_id=s.id,
                    value=round(base_val + offset, 1),
                    timestamp=now - timedelta(hours=h)
                )
            )
    db.add_all(readings)
    db.commit()

    # 5. Alerts
    alerts_data = [
        Alert(
            farm_id=farm.id,
            field_id=field_objs[2].id,
            sensor_id=sensor_objs[2].id,
            alert_type="Low Soil Moisture",
            severity="Critical",
            title="Soil Moisture Below Critical Threshold in Tomato Field B2",
            description="Zone C moisture dropped to 31.8% (threshold is 35.0%). Plant transpirational stress observed.",
            status="Active",
            timestamp=now - timedelta(minutes=42)
        ),
        Alert(
            farm_id=farm.id,
            field_id=field_objs[3].id,
            sensor_id=sensor_objs[19].id,
            alert_type="Sensor Offline",
            severity="Warning",
            title="Auxiliary Deep Moisture Probe (SM-04B) Offline",
            description="Sensor heartbeat failed. Last ping received 6 hours ago. Possible telemetry battery failure.",
            status="Active",
            timestamp=now - timedelta(hours=6)
        ),
        Alert(
            farm_id=farm.id,
            field_id=field_objs[0].id,
            sensor_id=sensor_objs[0].id,
            alert_type="High Temperature",
            severity="Warning",
            title="Elevated Canopy Temperature Approaching 28°C",
            description="Peak mid-day solar radiation detected. North Field irrigation recommended if moisture declines further.",
            status="Acknowledged",
            timestamp=now - timedelta(hours=2),
            acknowledged_at=now - timedelta(hours=1)
        )
    ]
    db.add_all(alerts_data)
    db.commit()

    # 6. AI Insights
    insights_data = [
        AIInsight(
            farm_id=farm.id,
            field_id=field_objs[2].id,
            title="Soil moisture in Tomato Field is below recommended threshold",
            explanation="Real-time moisture in Zone C (31.8%) is 3.2% under optimal range. Irrigation recommended immediately to prevent fruit cracking.",
            priority="Critical",
            category="Irrigation",
            action_label="Start Zone C Irrigation (25m)",
            action_type="TRIGGER_IRRIGATION",
            action_payload='{"zone_code": "ZONE-C", "duration": 25}',
            is_applied=False,
            timestamp=now - timedelta(minutes=30)
        ),
        AIInsight(
            farm_id=farm.id,
            field_id=field_objs[3].id,
            title="Rain expected tomorrow; consider delaying scheduled wheat irrigation",
            explanation="Weather forecast indicates 75% precipitation probability tomorrow with 14mm expected rainfall. Suspending Zone D cycle will save ~320L of water.",
            priority="High",
            category="Weather",
            action_label="Postpone Zone D Schedule",
            action_type="POSTPONE_IRRIGATION",
            action_payload='{"zone_code": "ZONE-D", "postpone_hours": 24}',
            is_applied=False,
            timestamp=now - timedelta(hours=1)
        ),
        AIInsight(
            farm_id=farm.id,
            field_id=field_objs[0].id,
            title="Crop health has improved 6% over the last week in North Field",
            explanation="NDVI vegetation index has climbed from 0.76 to 0.82 following automated foliar fertigation. Nitrogen uptake is at seasonal optimal.",
            priority="Low",
            category="Crop Health",
            action_label="View Field NDVI Analytics",
            action_type="VIEW_FIELD",
            action_payload='{"field_id": ' + str(field_objs[0].id) + '}',
            is_applied=False,
            timestamp=now - timedelta(hours=4)
        ),
        AIInsight(
            farm_id=farm.id,
            field_id=field_objs[3].id,
            title="Sensor SM-04B has stopped reporting data",
            explanation="Mesh IoT Gateway lost ping response from auxiliary root sensor in Wheat Field. Switch to redundant SM-04 sensor telemetry.",
            priority="Medium",
            category="Sensor",
            action_label="Diagnose Sensor Gateway",
            action_type="DIAGNOSE_SENSOR",
            action_payload='{"sensor_code": "SM-04B"}',
            is_applied=False,
            timestamp=now - timedelta(hours=5)
        ),
        AIInsight(
            farm_id=farm.id,
            field_id=field_objs[1].id,
            title="Greenhouse Zone B energy & water efficiency running at 98.4%",
            explanation="Precision closed-loop drip system reduced run-off by 22% compared to historical 30-day averages. Soil pH and EC remain stable.",
            priority="Low",
            category="Irrigation",
            action_label="Export Efficiency Report",
            action_type="EXPORT_REPORT",
            action_payload='{"zone_code": "ZONE-B"}',
            is_applied=False,
            timestamp=now - timedelta(hours=8)
        )
    ]
    db.add_all(insights_data)
    db.commit()

    # 7. Default Settings
    settings_data = [
        FarmSetting(key="units", value="metric"),
        FarmSetting(key="update_interval_sec", value="3"),
        FarmSetting(key="ai_confidence_threshold", value="85"),
        FarmSetting(key="notifications_enabled", value="true"),
        FarmSetting(key="irrigation_auto_mode", value="true"),
        FarmSetting(key="demo_mode", value="true"),
        FarmSetting(key="theme", value="light")
    ]
    db.add_all(settings_data)
    db.commit()
