export interface Farm {
  id: number;
  name: string;
  location: string;
  total_acres: number;
  created_at?: string;
}

export interface Field {
  id: number;
  farm_id: number;
  name: string;
  zone_code: string;
  crop_name: string;
  crop_stage: string;
  soil_type: string;
  area_acres: number;
  health_score: number;
  soil_moisture: number;
  soil_temp: number;
  soil_ph: number;
  ndvi: number;
  status: 'Healthy' | 'Moderate Stress' | 'Needs Attention' | 'Critical';
  planting_date: string;
  harvest_date: string;
  estimated_yield_tons: number;
  svg_coords?: string;
}

export interface Sensor {
  id: number;
  sensor_code: string;
  name: string;
  sensor_type: 'Soil Moisture' | 'Soil Temperature' | 'Soil pH' | 'NPK Levels' | 'Ambient Weather' | 'Light Intensity';
  field_id?: number;
  current_reading: number;
  unit: string;
  min_safe: number;
  max_safe: number;
  status: 'Normal' | 'Warning' | 'Critical' | 'Offline';
  battery_pct: number;
  signal_strength: string;
  last_updated: string;
}

export interface IrrigationZone {
  id: number;
  farm_id: number;
  field_id?: number;
  name: string;
  code: string;
  status: 'Active' | 'Idle' | 'Scheduled' | 'Paused';
  is_auto: boolean;
  moisture_threshold: number;
  duration_minutes: number;
  elapsed_minutes: number;
  water_usage_l: number;
  last_irrigated: string;
  next_scheduled: string;
  pump_active: boolean;
}

export interface Alert {
  id: number;
  farm_id: number;
  field_id?: number;
  sensor_id?: number;
  alert_type: string;
  severity: 'Critical' | 'Warning' | 'Info';
  title: string;
  description: string;
  status: 'Active' | 'Acknowledged' | 'Resolved' | 'Snoozed';
  timestamp: string;
  acknowledged_at?: string;
  resolved_at?: string;
  snoozed_until?: string;
}

export interface AIInsight {
  id: number;
  farm_id: number;
  field_id?: number;
  title: string;
  explanation: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  category: 'Irrigation' | 'Crop Health' | 'Weather' | 'Sensor' | 'Pest';
  action_label: string;
  action_type: string;
  action_payload: string;
  is_applied: boolean;
  timestamp: string;
}

export interface WeatherData {
  location?: {
    name: string;
    lat: number;
    lon: number;
    timezone?: string;
    source: string;
    updated_at: string;
  };
  current: {
    temp: number;
    feels_like: number;
    humidity: number;
    wind_speed: number;
    rain_probability: number;
    uv_index: number;
    condition: string;
    sunrise: string;
    sunset: string;
  };
  prediction_summary?: {
    next_24h_rain_mm: number;
    peak_rain_prob_24h: number;
    evapotranspiration_mm_day: number;
    irrigation_advice: string;
    spray_window: string;
  };
  forecast_24h: Array<{
    time: string;
    temp: number;
    condition: string;
    rain_prob: number;
    precip_mm?: number;
  }>;
  forecast_7d: Array<{
    day: string;
    date?: string;
    high: number;
    low: number;
    condition: string;
    rain_prob: number;
    precip_mm?: number;
    icon: string;
  }>;
  alerts: Array<{
    id: string;
    severity: string;
    title: string;
    description: string;
    valid_until: string;
  }>;
  recommendations: Array<{
    title: string;
    reason: string;
    impact: string;
  }>;
}

export interface DashboardOverviewData {
  farm: Farm;
  total_area_acres: number;
  active_fields_count: number;
  avg_crop_health: number;
  avg_soil_moisture: number;
  ambient_temp: number;
  ambient_humidity: number;
  rain_probability: number;
  water_usage_today_l: number;
  active_irrigation_count: number;
  total_irrigation_zones: number;
  sensors_online_count: number;
  total_sensors_count: number;
  sparklines: {
    crop_health: number[];
    soil_moisture: number[];
    temperature: number[];
    water_usage: number[];
  };
  fields: Field[];
  zones: IrrigationZone[];
  sensors: Sensor[];
  recent_alerts: Alert[];
  active_insights: AIInsight[];
  system_status: string;
  is_demo: boolean;
  timestamp: string;
}

export interface DiseaseDiagnosis {
  is_demo: boolean;
  crop: string;
  disease_name: string;
  confidence_score: number;
  severity: string;
  symptoms_detected: string[];
  root_cause: string;
  treatment_steps: string[];
  prevention_guidelines: string[];
  recommended_pesticides?: Array<{
    name: string;
    type: string;
    dosage: string;
    schedule: string;
  }>;
  recommended_fertilizers?: Array<{
    name: string;
    npk_ratio: string;
    dosage: string;
    purpose: string;
  }>;
}

export interface PesticideStore {
  id: string;
  name: string;
  category: string;
  address: string;
  distance_km: number;
  phone: string;
  open_hours: string;
  in_stock: string[];
  lat: number;
  lon: number;
  maps_url: string;
  source: string;
}

export interface PesticideLocationsResponse {
  location: {
    name: string;
    lat: number;
    lon: number;
  };
  source: string;
  count: number;
  stores: PesticideStore[];
}
