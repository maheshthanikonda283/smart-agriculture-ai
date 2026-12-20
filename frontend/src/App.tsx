import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ToastContainer, ToastMessage } from './components/common/Toast';
import { OverviewView } from './components/views/OverviewView';
import { LiveMonitoringView } from './components/views/LiveMonitoringView';
import { CropHealthView } from './components/views/CropHealthView';
import { PesticideLocationsView } from './components/views/PesticideLocationsView';
import { SensorsView } from './components/views/SensorsView';
import { SmartIrrigationView } from './components/views/SmartIrrigationView';
import { WeatherView } from './components/views/WeatherView';
import { AIInsightsView } from './components/views/AIInsightsView';
import { AlertsView } from './components/views/AlertsView';
import { AnalyticsReportsView } from './components/views/AnalyticsReportsView';
import { FarmManagementView } from './components/views/FarmManagementView';
import { SettingsView } from './components/views/SettingsView';

import { DashboardOverviewData, Farm, Field, Sensor, IrrigationZone, Alert, AIInsight, WeatherData } from './types';
import { api } from './services/api';
import { telemetryService } from './services/websocket';

// Baseline initial data so app renders instantly without blank flash
const INITIAL_DATA: DashboardOverviewData = {
  farm: {
    id: 1,
    name: 'Verdant Crest Precision Farm',
    location: 'Salinas Valley, CA — Sector 4G',
    total_acres: 24.8,
  },
  total_area_acres: 24.8,
  active_fields_count: 10,
  avg_crop_health: 92.4,
  avg_soil_moisture: 43.0,
  ambient_temp: 28.0,
  ambient_humidity: 58,
  rain_probability: 15,
  water_usage_today_l: 1240.0,
  active_irrigation_count: 1,
  total_irrigation_zones: 4,
  sensors_online_count: 18,
  total_sensors_count: 20,
  sparklines: {
    crop_health: [88, 89, 90, 91, 91, 92, 92.4],
    soil_moisture: [46, 45, 44, 43, 42, 43, 43.0],
    temperature: [24, 25, 27, 28, 29, 28, 28.0],
    water_usage: [950, 1020, 1100, 1180, 1210, 1240, 1240.0],
  },
  fields: [
    {
      id: 1,
      farm_id: 1,
      name: 'North Field — Heirloom Tomato',
      zone_code: 'ZONE-A',
      crop_name: 'Heirloom Tomato',
      crop_stage: 'Early Fruiting',
      soil_type: 'Clay Loam',
      area_acres: 4.2,
      health_score: 94.0,
      soil_moisture: 43.5,
      soil_temp: 22.1,
      soil_ph: 6.5,
      ndvi: 0.82,
      status: 'Healthy',
      planting_date: '2026-08-10',
      harvest_date: '2026-12-18',
      estimated_yield_tons: 18.5,
      svg_coords: '30,30,220,130',
    },
    {
      id: 2,
      farm_id: 1,
      name: 'Greenhouse Alpha — Bell Pepper',
      zone_code: 'ZONE-B',
      crop_name: 'Bell Pepper',
      crop_stage: 'Flowering & Pollination',
      soil_type: 'Perlite Peat Mix',
      area_acres: 2.1,
      health_score: 96.5,
      soil_moisture: 48.0,
      soil_temp: 23.4,
      soil_ph: 6.4,
      ndvi: 0.88,
      status: 'Healthy',
      planting_date: '2026-09-01',
      harvest_date: '2026-12-30',
      estimated_yield_tons: 12.0,
      svg_coords: '280,30,210,130',
    },
    {
      id: 3,
      farm_id: 1,
      name: 'Tomato Field B2 — Roma Tomatoes',
      zone_code: 'ZONE-C',
      crop_name: 'Roma Tomato',
      crop_stage: 'Vegetative Growth',
      soil_type: 'Sandy Loam',
      area_acres: 3.8,
      health_score: 78.5,
      soil_moisture: 31.8,
      soil_temp: 24.8,
      soil_ph: 6.8,
      ndvi: 0.69,
      status: 'Needs Attention',
      planting_date: '2026-09-18',
      harvest_date: '2027-01-10',
      estimated_yield_tons: 15.2,
      svg_coords: '520,30,230,130',
    },
    {
      id: 4,
      farm_id: 1,
      name: 'Golden Wheat Field — Hard Red Winter',
      zone_code: 'ZONE-D',
      crop_name: 'Hard Red Wheat',
      crop_stage: 'Tillering Stage',
      soil_type: 'Silt Loam',
      area_acres: 5.4,
      health_score: 91.0,
      soil_moisture: 41.2,
      soil_temp: 19.8,
      soil_ph: 6.7,
      ndvi: 0.76,
      status: 'Healthy',
      planting_date: '2026-10-02',
      harvest_date: '2027-03-25',
      estimated_yield_tons: 24.0,
      svg_coords: '30,190,220,140',
    },
    {
      id: 5,
      farm_id: 1,
      name: 'Maize Sector 3 — Sweet Corn',
      zone_code: 'ZONE-E',
      crop_name: 'Sweet Corn',
      crop_stage: 'Tasseling & Silking',
      soil_type: 'Rich Loam',
      area_acres: 3.6,
      health_score: 88.0,
      soil_moisture: 39.5,
      soil_temp: 22.8,
      soil_ph: 6.5,
      ndvi: 0.79,
      status: 'Healthy',
      planting_date: '2026-08-20',
      harvest_date: '2026-12-12',
      estimated_yield_tons: 16.8,
      svg_coords: '280,190,210,140',
    },
    {
      id: 6,
      farm_id: 1,
      name: 'Berry Orchards — Strawberries',
      zone_code: 'ZONE-F',
      crop_name: 'Strawberries',
      crop_stage: 'Ripening & Harvesting',
      soil_type: 'Acidic Loam',
      area_acres: 2.2,
      health_score: 95.0,
      soil_moisture: 45.2,
      soil_temp: 20.6,
      soil_ph: 5.8,
      ndvi: 0.85,
      status: 'Healthy',
      planting_date: '2026-07-15',
      harvest_date: '2026-12-05',
      estimated_yield_tons: 9.4,
      svg_coords: '520,190,230,140',
    },
    {
      id: 7,
      farm_id: 1,
      name: 'Soy Plot 4 — High Yield Soybean',
      zone_code: 'ZONE-G',
      crop_name: 'Soybean',
      crop_stage: 'Pod Development',
      soil_type: 'Loam',
      area_acres: 2.5,
      health_score: 83.0,
      soil_moisture: 37.0,
      soil_temp: 23.1,
      soil_ph: 6.6,
      ndvi: 0.72,
      status: 'Moderate Stress',
      planting_date: '2026-08-28',
      harvest_date: '2027-01-05',
      estimated_yield_tons: 8.0,
      svg_coords: '30,360,220,130',
    },
    {
      id: 8,
      farm_id: 1,
      name: 'Sunset Vineyard — Pinot Noir',
      zone_code: 'ZONE-H',
      crop_name: 'Wine Grape',
      crop_stage: 'Post-Harvest Senescence',
      soil_type: 'Gravelly Loam',
      area_acres: 1.0,
      health_score: 90.0,
      soil_moisture: 40.0,
      soil_temp: 19.2,
      soil_ph: 6.9,
      ndvi: 0.74,
      status: 'Healthy',
      planting_date: '2024-04-10',
      harvest_date: '2026-10-30',
      estimated_yield_tons: 5.2,
      svg_coords: '280,360,210,130',
    },
    {
      id: 9,
      farm_id: 1,
      name: 'Mango Orchard — Banganapalle Mango',
      zone_code: 'ZONE-I',
      crop_name: 'Banganapalle Mango',
      crop_stage: 'Early Fruiting & Panicle Set',
      soil_type: 'Red Sandy Loam',
      area_acres: 3.4,
      health_score: 95.5,
      soil_moisture: 44.0,
      soil_temp: 22.6,
      soil_ph: 6.5,
      ndvi: 0.86,
      status: 'Healthy',
      planting_date: '2024-07-10',
      harvest_date: '2027-04-18',
      estimated_yield_tons: 16.5,
      svg_coords: '520,360,230,130',
    },
    {
      id: 10,
      farm_id: 1,
      name: 'Peanut Plot — Kadiri Groundnut',
      zone_code: 'ZONE-J',
      crop_name: 'Peanut',
      crop_stage: 'Pegging & Pod Maturation',
      soil_type: 'Loose Sandy Loam',
      area_acres: 3.1,
      health_score: 92.5,
      soil_moisture: 41.5,
      soil_temp: 23.0,
      soil_ph: 6.3,
      ndvi: 0.80,
      status: 'Healthy',
      planting_date: '2026-09-05',
      harvest_date: '2027-01-15',
      estimated_yield_tons: 7.8,
      svg_coords: '30,510,720,90',
    },
  ],
  zones: [
    {
      id: 1,
      farm_id: 1,
      field_id: 1,
      name: 'Zone A — North Field',
      code: 'ZONE-A',
      status: 'Active',
      is_auto: true,
      moisture_threshold: 36.0,
      duration_minutes: 30,
      elapsed_minutes: 12,
      water_usage_l: 480.0,
      last_irrigated: 'Today at 05:30 AM',
      next_scheduled: 'Today at 18:00 PM',
      pump_active: true,
    },
    {
      id: 2,
      farm_id: 1,
      field_id: 2,
      name: 'Zone B — Greenhouse',
      code: 'ZONE-B',
      status: 'Idle',
      is_auto: true,
      moisture_threshold: 42.0,
      duration_minutes: 20,
      elapsed_minutes: 0,
      water_usage_l: 260.0,
      last_irrigated: 'Today at 06:15 AM',
      next_scheduled: 'Tomorrow at 06:00 AM',
      pump_active: false,
    },
    {
      id: 3,
      farm_id: 1,
      field_id: 3,
      name: 'Zone C — Tomato Field',
      code: 'ZONE-C',
      status: 'Idle',
      is_auto: false,
      moisture_threshold: 35.0,
      duration_minutes: 35,
      elapsed_minutes: 0,
      water_usage_l: 190.0,
      last_irrigated: 'Yesterday at 17:00 PM',
      next_scheduled: 'Pending Manual Start',
      pump_active: false,
    },
    {
      id: 4,
      farm_id: 1,
      field_id: 4,
      name: 'Zone D — Wheat Field',
      code: 'ZONE-D',
      status: 'Scheduled',
      is_auto: true,
      moisture_threshold: 34.0,
      duration_minutes: 45,
      elapsed_minutes: 0,
      water_usage_l: 310.0,
      last_irrigated: '2 days ago',
      next_scheduled: 'Tonight at 21:00 PM',
      pump_active: false,
    },
  ],
  sensors: [
    { id: 1, sensor_code: 'SM-01', name: 'Soil Moisture Probe Alpha', sensor_type: 'Soil Moisture', field_id: 1, current_reading: 43.5, unit: '%', min_safe: 30.0, max_safe: 60.0, status: 'Normal', battery_pct: 96, signal_strength: 'Excellent', last_updated: new Date().toISOString() },
    { id: 2, sensor_code: 'SM-02', name: 'Soil Moisture Probe Beta', sensor_type: 'Soil Moisture', field_id: 2, current_reading: 48.0, unit: '%', min_safe: 35.0, max_safe: 65.0, status: 'Normal', battery_pct: 92, signal_strength: 'Excellent', last_updated: new Date().toISOString() },
    { id: 3, sensor_code: 'SM-03', name: 'Soil Moisture Probe Gamma', sensor_type: 'Soil Moisture', field_id: 3, current_reading: 31.8, unit: '%', min_safe: 35.0, max_safe: 60.0, status: 'Warning', battery_pct: 88, signal_strength: 'Good', last_updated: new Date().toISOString() },
    { id: 4, sensor_code: 'SM-04', name: 'Soil Moisture Probe Delta', sensor_type: 'Soil Moisture', field_id: 4, current_reading: 41.2, unit: '%', min_safe: 30.0, max_safe: 60.0, status: 'Normal', battery_pct: 94, signal_strength: 'Excellent', last_updated: new Date().toISOString() },
    { id: 5, sensor_code: 'SM-05', name: 'Soil Moisture Probe Epsilon', sensor_type: 'Soil Moisture', field_id: 5, current_reading: 39.5, unit: '%', min_safe: 30.0, max_safe: 60.0, status: 'Normal', battery_pct: 89, signal_strength: 'Good', last_updated: new Date().toISOString() },
    { id: 6, sensor_code: 'SM-06', name: 'Soil Moisture Probe Zeta', sensor_type: 'Soil Moisture', field_id: 6, current_reading: 45.2, unit: '%', min_safe: 35.0, max_safe: 65.0, status: 'Normal', battery_pct: 97, signal_strength: 'Excellent', last_updated: new Date().toISOString() },
    { id: 7, sensor_code: 'SM-07', name: 'Soil Moisture Probe Eta', sensor_type: 'Soil Moisture', field_id: 7, current_reading: 37.0, unit: '%', min_safe: 30.0, max_safe: 60.0, status: 'Normal', battery_pct: 84, signal_strength: 'Good', last_updated: new Date().toISOString() },
    { id: 8, sensor_code: 'SM-08', name: 'Soil Moisture Probe Theta', sensor_type: 'Soil Moisture', field_id: 8, current_reading: 40.0, unit: '%', min_safe: 30.0, max_safe: 60.0, status: 'Normal', battery_pct: 91, signal_strength: 'Good', last_updated: new Date().toISOString() },
    { id: 9, sensor_code: 'ST-01', name: 'Soil Temp Transducer N1', sensor_type: 'Soil Temperature', field_id: 1, current_reading: 22.1, unit: '°C', min_safe: 14.0, max_safe: 28.0, status: 'Normal', battery_pct: 93, signal_strength: 'Excellent', last_updated: new Date().toISOString() },
    { id: 10, sensor_code: 'ST-02', name: 'Greenhouse Root Temp', sensor_type: 'Soil Temperature', field_id: 2, current_reading: 23.4, unit: '°C', min_safe: 16.0, max_safe: 30.0, status: 'Normal', battery_pct: 98, signal_strength: 'Excellent', last_updated: new Date().toISOString() },
    { id: 11, sensor_code: 'ST-03', name: 'Tomato B2 Soil Temp', sensor_type: 'Soil Temperature', field_id: 3, current_reading: 24.8, unit: '°C', min_safe: 14.0, max_safe: 28.0, status: 'Normal', battery_pct: 89, signal_strength: 'Good', last_updated: new Date().toISOString() },
    { id: 12, sensor_code: 'ST-04', name: 'Wheat Root Thermal Sensor', sensor_type: 'Soil Temperature', field_id: 4, current_reading: 19.8, unit: '°C', min_safe: 12.0, max_safe: 26.0, status: 'Normal', battery_pct: 90, signal_strength: 'Good', last_updated: new Date().toISOString() },
    { id: 13, sensor_code: 'SPH-01', name: 'Electrochemical pH Probe 1', sensor_type: 'Soil pH', field_id: 1, current_reading: 6.5, unit: 'pH', min_safe: 5.8, max_safe: 7.2, status: 'Normal', battery_pct: 87, signal_strength: 'Good', last_updated: new Date().toISOString() },
    { id: 14, sensor_code: 'SPH-02', name: 'Greenhouse Substrate pH', sensor_type: 'Soil pH', field_id: 2, current_reading: 6.4, unit: 'pH', min_safe: 5.5, max_safe: 7.0, status: 'Normal', battery_pct: 95, signal_strength: 'Excellent', last_updated: new Date().toISOString() },
    { id: 15, sensor_code: 'SPH-03', name: 'Berry Orchard pH Probe', sensor_type: 'Soil pH', field_id: 6, current_reading: 5.8, unit: 'pH', min_safe: 5.2, max_safe: 6.5, status: 'Normal', battery_pct: 82, signal_strength: 'Good', last_updated: new Date().toISOString() },
    { id: 16, sensor_code: 'NPK-01', name: 'Optical NPK Multi-Sensor A', sensor_type: 'NPK Levels', field_id: 1, current_reading: 142.0, unit: 'mg/kg', min_safe: 100.0, max_safe: 220.0, status: 'Normal', battery_pct: 91, signal_strength: 'Good', last_updated: new Date().toISOString() },
    { id: 17, sensor_code: 'NPK-02', name: 'Optical NPK Multi-Sensor B', sensor_type: 'NPK Levels', field_id: 3, current_reading: 115.0, unit: 'mg/kg', min_safe: 100.0, max_safe: 220.0, status: 'Normal', battery_pct: 85, signal_strength: 'Fair', last_updated: new Date().toISOString() },
    { id: 18, sensor_code: 'WS-01', name: 'Canopy Weather Microstation', sensor_type: 'Ambient Weather', field_id: 1, current_reading: 28.0, unit: '°C', min_safe: 10.0, max_safe: 38.0, status: 'Normal', battery_pct: 99, signal_strength: 'Excellent', last_updated: new Date().toISOString() },
    { id: 19, sensor_code: 'SM-04B', name: 'Auxiliary Deep Moisture Probe', sensor_type: 'Soil Moisture', field_id: 4, current_reading: 0.0, unit: '%', min_safe: 30.0, max_safe: 60.0, status: 'Offline', battery_pct: 0, signal_strength: 'No Signal', last_updated: new Date().toISOString() },
    { id: 20, sensor_code: 'NPK-03', name: 'Auxiliary NPK Tester South', sensor_type: 'NPK Levels', field_id: 7, current_reading: 0.0, unit: 'mg/kg', min_safe: 100.0, max_safe: 220.0, status: 'Offline', battery_pct: 0, signal_strength: 'No Signal', last_updated: new Date().toISOString() },
  ],
  recent_alerts: [
    {
      id: 1,
      farm_id: 1,
      field_id: 3,
      sensor_id: 3,
      alert_type: 'Low Soil Moisture',
      severity: 'Critical',
      title: 'Soil Moisture Below Critical Threshold in Tomato Field B2',
      description: 'Zone C moisture dropped to 31.8% (threshold is 35.0%). Plant transpirational stress observed.',
      status: 'Active',
      timestamp: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    },
    {
      id: 2,
      farm_id: 1,
      field_id: 4,
      sensor_id: 19,
      alert_type: 'Sensor Offline',
      severity: 'Warning',
      title: 'Auxiliary Deep Moisture Probe (SM-04B) Offline',
      description: 'Sensor heartbeat failed. Last ping received 6 hours ago. Possible telemetry battery failure.',
      status: 'Active',
      timestamp: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    },
    {
      id: 3,
      farm_id: 1,
      field_id: 1,
      sensor_id: 1,
      alert_type: 'High Temperature',
      severity: 'Warning',
      title: 'Elevated Canopy Temperature Approaching 28°C',
      description: 'Peak mid-day solar radiation detected. North Field irrigation recommended if moisture declines further.',
      status: 'Acknowledged',
      timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    },
  ],
  active_insights: [
    {
      id: 1,
      farm_id: 1,
      field_id: 3,
      title: 'Soil moisture in Tomato Field is below recommended threshold',
      explanation: 'Real-time moisture in Zone C (31.8%) is 3.2% under optimal range. Irrigation recommended immediately to prevent fruit cracking.',
      priority: 'Critical',
      category: 'Irrigation',
      action_label: 'Start Zone C Irrigation (25m)',
      action_type: 'TRIGGER_IRRIGATION',
      action_payload: '{"zone_code": "ZONE-C", "duration": 25}',
      is_applied: false,
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
    {
      id: 2,
      farm_id: 1,
      field_id: 4,
      title: 'Rain expected tomorrow; consider delaying scheduled wheat irrigation',
      explanation: 'Weather forecast indicates 75% precipitation probability tomorrow with 14mm expected rainfall. Suspending Zone D cycle will save ~320L of water.',
      priority: 'High',
      category: 'Weather',
      action_label: 'Postpone Zone D Schedule',
      action_type: 'POSTPONE_IRRIGATION',
      action_payload: '{"zone_code": "ZONE-D", "postpone_hours": 24}',
      is_applied: false,
      timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    },
    {
      id: 3,
      farm_id: 1,
      field_id: 1,
      title: 'Crop health has improved 6% over the last week in North Field',
      explanation: 'NDVI vegetation index has climbed from 0.76 to 0.82 following automated foliar fertigation. Nitrogen uptake is at seasonal optimal.',
      priority: 'Low',
      category: 'Crop Health',
      action_label: 'View Field NDVI Analytics',
      action_type: 'VIEW_FIELD',
      action_payload: '{"field_id": 1}',
      is_applied: false,
      timestamp: new Date(Date.now() - 240 * 60 * 1000).toISOString(),
    },
    {
      id: 4,
      farm_id: 1,
      field_id: 4,
      title: 'Sensor SM-04B has stopped reporting data',
      explanation: 'Mesh IoT Gateway lost ping response from auxiliary root sensor in Wheat Field. Switch to redundant SM-04 sensor telemetry.',
      priority: 'Medium',
      category: 'Sensor',
      action_label: 'Diagnose Sensor Gateway',
      action_type: 'DIAGNOSE_SENSOR',
      action_payload: '{"sensor_code": "SM-04B"}',
      is_applied: false,
      timestamp: new Date(Date.now() - 300 * 60 * 1000).toISOString(),
    },
  ],
  system_status: 'All Systems Operational',
  is_demo: true,
  timestamp: new Date().toISOString(),
};

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [dashboardData, setDashboardData] = useState<DashboardOverviewData>(INITIAL_DATA);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [farms, setFarms] = useState<Farm[]>([INITIAL_DATA.farm]);
  const [selectedFarmId, setSelectedFarmId] = useState<number>(INITIAL_DATA.farm.id);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'reconnecting' | 'simulated' | 'stale'>('reconnecting');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({
    units: 'metric',
    update_interval_sec: '3',
    ai_confidence_threshold: '85',
    notifications_enabled: 'true',
    irrigation_auto_mode: 'true',
    demo_mode: 'true',
  });

  const addToast = (type: 'success' | 'warning' | 'info', title: string, message?: string) => {
    const id = Date.now().toString() + Math.random().toString();
    setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Initial Data Fetch
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [overviewRes, farmsRes, weatherRes, settingsRes] = await Promise.allSettled([
          api.getOverview(),
          api.getFarms(),
          api.getWeather(),
          api.getSettings(),
        ]);

        if (overviewRes.status === 'fulfilled') setDashboardData((prev) => ({ ...prev, ...overviewRes.value }));
        if (farmsRes.status === 'fulfilled') setFarms(farmsRes.value);
        if (weatherRes.status === 'fulfilled') setWeatherData(weatherRes.value);
        if (settingsRes.status === 'fulfilled') setSettings(settingsRes.value);
      } catch (e) {
        console.warn('Initial backend load failed, using live fallback simulation engine', e);
      }
    };
    loadInitialData();

    // Subscribe to live telemetry
    const unsubscribeTelemetry = telemetryService.subscribe((update) => {
      setDashboardData((prev) => ({
        ...prev,
        ...update,
        sparklines: {
          ...prev.sparklines,
          soil_moisture: [...prev.sparklines.soil_moisture.slice(1), update.avg_soil_moisture || prev.avg_soil_moisture],
          temperature: [...prev.sparklines.temperature.slice(1), update.ambient_temp || prev.ambient_temp],
          water_usage: [...prev.sparklines.water_usage.slice(1), update.water_usage_today_l || prev.water_usage_today_l],
        },
      }));
    });

    const unsubscribeStatus = telemetryService.subscribeStatus((st) => {
      setConnectionStatus(st);
    });

    return () => {
      unsubscribeTelemetry();
      unsubscribeStatus();
    };
  }, []);

  // Handlers
  const handleStartIrrigation = async (zoneId: number, durationMinutes?: number) => {
    try {
      await api.startIrrigation(zoneId, durationMinutes);
    } catch {}
    setDashboardData((prev) => {
      const updatedZones = prev.zones.map((z) =>
        z.id === zoneId ? { ...z, pump_active: true, status: 'Active' as const, elapsed_minutes: 0 } : z
      );
      const zone = prev.zones.find((z) => z.id === zoneId);
      addToast('success', 'Irrigation Valve Activated', `VFD pump engaged for ${zone?.name || 'Sector'}`);
      return { ...prev, zones: updatedZones, active_irrigation_count: updatedZones.filter((z) => z.pump_active).length };
    });
  };

  const handleStopIrrigation = async (zoneId: number) => {
    try {
      await api.stopIrrigation(zoneId);
    } catch {}
    setDashboardData((prev) => {
      const updatedZones = prev.zones.map((z) =>
        z.id === zoneId ? { ...z, pump_active: false, status: 'Idle' as const } : z
      );
      const zone = prev.zones.find((z) => z.id === zoneId);
      addToast('info', 'Irrigation Halted', `Closed solenoid flow to ${zone?.name || 'Sector'}`);
      return { ...prev, zones: updatedZones, active_irrigation_count: updatedZones.filter((z) => z.pump_active).length };
    });
  };

  const handleToggleAutoMode = async (zoneId: number) => {
    try {
      await api.updateIrrigationSettings(zoneId, { action: 'toggle_auto' });
    } catch {}
    setDashboardData((prev) => {
      const target = prev.zones.find((z) => z.id === zoneId);
      const newAuto = target ? !target.is_auto : true;
      addToast('info', `${target?.name || 'Zone'} Mode Updated`, `Switched to ${newAuto ? 'Autonomous AI Auto-Drip' : 'Manual Control'}`);
      return {
        ...prev,
        zones: prev.zones.map((z) => (z.id === zoneId ? { ...z, is_auto: !z.is_auto } : z)),
      };
    });
  };

  const handleUpdateThreshold = async (zoneId: number, threshold: number) => {
    try {
      await api.updateIrrigationSettings(zoneId, { action: 'update_threshold', moisture_threshold: threshold });
    } catch {}
    setDashboardData((prev) => ({
      ...prev,
      zones: prev.zones.map((z) => (z.id === zoneId ? { ...z, moisture_threshold: threshold } : z)),
    }));
    addToast('success', 'Threshold Calibrated', `Auto trigger adjusted to ${threshold}% soil moisture`);
  };

  const handleAcknowledgeAlert = async (alertId: number) => {
    try {
      await api.updateAlert(alertId, 'acknowledge');
    } catch {}
    setDashboardData((prev) => ({
      ...prev,
      recent_alerts: prev.recent_alerts.map((a) =>
        a.id === alertId ? { ...a, status: 'Acknowledged' as const } : a
      ),
    }));
    addToast('info', 'Alert Acknowledged', 'Agronomist notified and investigation logged.');
  };

  const handleUpdateAlert = async (alertId: number, action: 'acknowledge' | 'resolve' | 'snooze', snoozeMinutes?: number) => {
    try {
      await api.updateAlert(alertId, action, snoozeMinutes);
    } catch {}
    if (action === 'resolve') {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
      addToast('success', 'Incident Resolved', 'Field telemetry restored within nominal safety range.');
    } else if (action === 'snooze') {
      addToast('info', 'Alert Snoozed', `Muted notifications for ${snoozeMinutes || 30} minutes.`);
    } else {
      addToast('info', 'Alert Acknowledged', 'Agronomist notified.');
    }
    setDashboardData((prev) => ({
      ...prev,
      recent_alerts: prev.recent_alerts.map((a) => {
        if (a.id === alertId) {
          const newStatus = action === 'resolve' ? 'Resolved' : action === 'acknowledge' ? 'Acknowledged' : 'Snoozed';
          return { ...a, status: newStatus as any };
        }
        return a;
      }),
    }));
  };

  const handleApplyInsight = async (insightId: number) => {
    try {
      await api.applyInsight(insightId);
    } catch {}
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    setDashboardData((prev) => {
      const insight = prev.active_insights.find((i) => i.id === insightId);
      addToast('success', 'AI Directive Executed', insight?.title || 'Optimal action applied');
      let updatedZones = prev.zones;
      if (insight && insight.action_type === 'TRIGGER_IRRIGATION') {
        updatedZones = prev.zones.map((z) =>
          z.code === 'ZONE-C' ? { ...z, pump_active: true, status: 'Active' as const } : z
        );
      }
      return {
        ...prev,
        zones: updatedZones,
        active_insights: prev.active_insights.map((i) =>
          i.id === insightId ? { ...i, is_applied: true } : i
        ),
      };
    });
  };

  const handleAddSensor = async (sensorData: Partial<Sensor>) => {
    try {
      const created = await api.createSensor(sensorData);
      setDashboardData((prev) => ({
        ...prev,
        sensors: [...prev.sensors, created],
        total_sensors_count: prev.total_sensors_count + 1,
      }));
    } catch {
      const newSensor: Sensor = {
        id: Date.now(),
        sensor_code: sensorData.sensor_code || 'SM-NEW',
        name: sensorData.name || 'New Sensor',
        sensor_type: sensorData.sensor_type || 'Soil Moisture',
        field_id: sensorData.field_id,
        current_reading: sensorData.current_reading || 42.0,
        unit: sensorData.unit || '%',
        min_safe: sensorData.min_safe || 30,
        max_safe: sensorData.max_safe || 60,
        status: 'Normal',
        battery_pct: 100,
        signal_strength: 'Excellent',
        last_updated: new Date().toISOString(),
      };
      setDashboardData((prev) => ({
        ...prev,
        sensors: [...prev.sensors, newSensor],
        total_sensors_count: prev.total_sensors_count + 1,
      }));
    }
    addToast('success', 'IoT Sensor Deployed', `Node ${sensorData.sensor_code} connected to LoRa mesh`);
  };

  const handleAddField = async (fieldData: Partial<Field>) => {
    try {
      const created = await api.createField(fieldData);
      setDashboardData((prev) => ({
        ...prev,
        fields: [...prev.fields, created],
        active_fields_count: prev.active_fields_count + 1,
      }));
    } catch {
      const newField: Field = {
        id: Date.now(),
        farm_id: selectedFarmId,
        name: fieldData.name || 'New Field',
        zone_code: fieldData.zone_code || 'ZONE-X',
        crop_name: fieldData.crop_name || 'Crop',
        crop_stage: fieldData.crop_stage || 'Early Stage',
        soil_type: fieldData.soil_type || 'Loam',
        area_acres: fieldData.area_acres || 2.5,
        health_score: 92.0,
        soil_moisture: 42.0,
        soil_temp: 21.0,
        soil_ph: 6.5,
        ndvi: 0.78,
        status: 'Healthy',
        planting_date: fieldData.planting_date || '2026-10-01',
        harvest_date: fieldData.harvest_date || '2027-02-15',
        estimated_yield_tons: 12.0,
      };
      setDashboardData((prev) => ({
        ...prev,
        fields: [...prev.fields, newField],
        active_fields_count: prev.active_fields_count + 1,
      }));
    }
    addToast('success', 'Cultivation Field Registered', `${fieldData.name} added to GIS layout`);
  };

  const handleUpdateField = async (fieldId: number, data: Partial<Field>) => {
    try {
      await api.updateField(fieldId, data);
    } catch {}
    setDashboardData((prev) => ({
      ...prev,
      fields: prev.fields.map((f) => (f.id === fieldId ? { ...f, ...data } : f)),
    }));
    addToast('success', 'Sector Updated', 'Cultivar phenology state updated successfully.');
  };

  const handleDeleteField = async (fieldId: number) => {
    try {
      await api.deleteField(fieldId);
    } catch {}
    setDashboardData((prev) => ({
      ...prev,
      fields: prev.fields.filter((f) => f.id !== fieldId),
      active_fields_count: Math.max(0, prev.active_fields_count - 1),
    }));
    addToast('warning', 'Sector Decommissioned', 'Field removed from operational management.');
  };

  const handleSaveSettings = async (newSettings: Record<string, string>) => {
    setSettings(newSettings);
    try {
      await api.updateSettings(newSettings);
    } catch {}
    addToast('success', 'Preferences Saved', 'Agronomic and telemetry rules updated.');
  };

  const handleRefreshWeather = async (lat: number, lon: number, locationName: string) => {
    try {
      const fresh = await api.getWeather(lat, lon, locationName);
      setWeatherData(fresh);
      setDashboardData((prev) => ({
        ...prev,
        ambient_temp: fresh.current.temp,
        ambient_humidity: fresh.current.humidity,
        rain_probability: fresh.current.rain_probability,
      }));
      addToast('success', 'Live Weather Synced', `${locationName}: ${fresh.current.temp}°C, ${fresh.current.condition}`);
    } catch {
      addToast('warning', 'Weather Sync Fallback', 'Using local meteorological model.');
    }
  };

  const handleTriggerSimulationEvent = (eventType: string) => {
    if (eventType === 'drought') {
      setDashboardData((prev) => {
        const fields = prev.fields.map((f) =>
          f.zone_code === 'ZONE-C' ? { ...f, soil_moisture: 28.5, status: 'Needs Attention' as const } : f
        );
        const alert: Alert = {
          id: Date.now(),
          farm_id: selectedFarmId,
          field_id: 3,
          alert_type: 'Low Soil Moisture',
          severity: 'Critical',
          title: 'Extreme Drought Stress in Tomato Field B2',
          description: 'Zone C soil moisture collapsed to 28.5%. Immediate emergency drip cycle mandated.',
          status: 'Active',
          timestamp: new Date().toISOString(),
        };
        return {
          ...prev,
          fields,
          avg_soil_moisture: 38.2,
          recent_alerts: [alert, ...prev.recent_alerts],
        };
      });
      addToast('warning', 'Drought Anomaly Injected', 'Critical moisture alert generated in Zone C.');
    } else if (eventType === 'rain') {
      setDashboardData((prev) => {
        const fields = prev.fields.map((f) => ({
          ...f,
          soil_moisture: Math.min(65.0, +(f.soil_moisture + 6.0).toFixed(1)),
          status: 'Healthy' as const,
        }));
        return {
          ...prev,
          fields,
          avg_soil_moisture: 48.5,
          rain_probability: 90,
        };
      });
      addToast('info', 'Rain Event Simulated', 'Root moisture replenished across all 8 sectors.');
    } else if (eventType === 'reset') {
      setDashboardData(INITIAL_DATA);
      addToast('success', 'Simulation Reset', 'All physical nodes and pumps restored to nominal baseline.');
    }
  };

  const unreadAlertCount = dashboardData.recent_alerts?.filter((a) => a.status === 'Active').length || 0;

  return (
    <div className="min-h-screen bg-[#f7f9f6] text-gray-900 flex">
      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        farms={farms}
        selectedFarmId={selectedFarmId}
        setSelectedFarmId={setSelectedFarmId}
        connectionStatus={connectionStatus}
        unreadAlertCount={unreadAlertCount}
      />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? 'pl-20' : 'pl-72'
        }`}
      >
        {/* Top Header */}
        <Header
          sidebarCollapsed={sidebarCollapsed}
          alerts={dashboardData.recent_alerts || []}
          unreadAlertCount={unreadAlertCount}
          connectionStatus={connectionStatus}
          onAcknowledgeAlert={handleAcknowledgeAlert}
          onNavigateToTab={setCurrentTab}
          ambientTemp={weatherData?.current?.temp ?? dashboardData.ambient_temp}
          rainProbability={weatherData?.current?.rain_probability ?? dashboardData.rain_probability}
          locationName={weatherData?.location?.name || 'KBHP Colony, Hyderabad'}
        />

        {/* View Router */}
        <main className="flex-1 mt-18 p-6 max-w-7xl w-full mx-auto">
          {currentTab === 'overview' && (
            <OverviewView
              data={dashboardData}
              onNavigateToTab={setCurrentTab}
              onStartIrrigation={handleStartIrrigation}
              onAcknowledgeAlert={handleAcknowledgeAlert}
              onApplyInsight={handleApplyInsight}
            />
          )}

          {currentTab === 'monitoring' && (
            <LiveMonitoringView
              fields={dashboardData.fields || []}
              sensors={dashboardData.sensors || []}
              zones={dashboardData.zones || []}
              ambientTemp={dashboardData.ambient_temp}
              ambientHumidity={dashboardData.ambient_humidity}
              rainProbability={dashboardData.rain_probability}
              onStartIrrigation={handleStartIrrigation}
              onStopIrrigation={handleStopIrrigation}
            />
          )}

          {currentTab === 'crop-health' && (
            <CropHealthView
              fields={dashboardData.fields || []}
              onNavigateToTab={setCurrentTab}
            />
          )}

          {currentTab === 'pesticide-locator' && (
            <PesticideLocationsView
              initialLat={weatherData?.location?.lat ?? 17.4875}
              initialLon={weatherData?.location?.lon ?? 78.3953}
              initialLocationName={weatherData?.location?.name ?? 'KBHP Colony, Hyderabad'}
            />
          )}

          {currentTab === 'sensors' && (
            <SensorsView
              sensors={dashboardData.sensors || []}
              fields={dashboardData.fields || []}
              onAddSensor={handleAddSensor}
            />
          )}

          {currentTab === 'irrigation' && (
            <SmartIrrigationView
              zones={dashboardData.zones || []}
              fields={dashboardData.fields || []}
              onStartIrrigation={handleStartIrrigation}
              onStopIrrigation={handleStopIrrigation}
              onToggleAutoMode={handleToggleAutoMode}
              onUpdateThreshold={handleUpdateThreshold}
            />
          )}

          {currentTab === 'weather' && (
            <WeatherView
              onRefreshWeather={handleRefreshWeather}
              weather={
                weatherData || {
                  location: {
                    name: 'KBHP Colony, Hyderabad',
                    lat: 17.4875,
                    lon: 78.3953,
                    timezone: 'Asia/Kolkata',
                    source: 'LIVE Open-Meteo',
                    updated_at: new Date().toISOString(),
                  },
                  current: {
                    temp: dashboardData.ambient_temp,
                    feels_like: +(dashboardData.ambient_temp + 1.5).toFixed(1),
                    humidity: dashboardData.ambient_humidity,
                    wind_speed: 12.4,
                    rain_probability: dashboardData.rain_probability,
                    uv_index: 7,
                    condition: 'Partly Sunny',
                    sunrise: '06:18 AM',
                    sunset: '17:42 PM',
                  },
                  forecast_24h: [
                    { time: '12:00', temp: 27.5, condition: 'Sunny', rain_prob: 5 },
                    { time: '14:00', temp: 28.5, condition: 'Partly Cloudy', rain_prob: 10 },
                    { time: '16:00', temp: 27.0, condition: 'Cloudy', rain_prob: 25 },
                    { time: '18:00', temp: 24.2, condition: 'Cloudy', rain_prob: 40 },
                    { time: '20:00', temp: 21.0, condition: 'Light Showers', rain_prob: 65 },
                    { time: '22:00', temp: 19.5, condition: 'Rain Showers', rain_prob: 75 },
                    { time: '00:00', temp: 18.0, condition: 'Rain', rain_prob: 80 },
                    { time: '04:00', temp: 16.5, condition: 'Overcast', rain_prob: 50 },
                    { time: '08:00', temp: 20.0, condition: 'Clear', rain_prob: 15 },
                  ],
                  forecast_7d: [
                    { day: 'Today', high: 29, low: 17, condition: 'Partly Sunny', rain_prob: 15, icon: 'Sun' },
                    { day: 'Tomorrow', high: 22, low: 15, condition: 'Rain Showers', rain_prob: 75, icon: 'CloudRain' },
                    { day: 'Wed', high: 24, low: 16, condition: 'Scattered Clouds', rain_prob: 30, icon: 'Cloud' },
                    { day: 'Thu', high: 27, low: 18, condition: 'Sunny', rain_prob: 5, icon: 'Sun' },
                    { day: 'Fri', high: 28, low: 18, condition: 'Sunny', rain_prob: 0, icon: 'Sun' },
                    { day: 'Sat', high: 26, low: 17, condition: 'Partly Cloudy', rain_prob: 20, icon: 'CloudSun' },
                    { day: 'Sun', high: 25, low: 16, condition: 'Clear Skies', rain_prob: 10, icon: 'Sun' },
                  ],
                  alerts: [
                    {
                      id: 'W-01',
                      severity: 'Advisory',
                      title: 'Moderate Rainfall Expected Tomorrow',
                      description: '12-16mm precipitation forecasted between 21:00 tonight and 06:00 tomorrow.',
                      valid_until: 'Tomorrow 12:00 PM',
                    },
                  ],
                  recommendations: [
                    {
                      title: 'Delay Scheduled Zone D Irrigation',
                      reason: 'Rain probability hits 75% tonight; soil will reach field capacity naturally.',
                      impact: 'Water savings of 320 Liters',
                    },
                    {
                      title: 'Optimal Foliar Spraying Window',
                      reason: 'Wind speeds below 8 km/h between 07:00 and 09:30 AM tomorrow.',
                      impact: 'Prevents pesticide drift and ensures 95% canopy adhesion',
                    },
                    {
                      title: 'No Frost Threat',
                      reason: 'Minimum overnight temperature remains comfortably at 15°C.',
                      impact: 'No thermal blanket deployment needed',
                    },
                  ],
                }
              }
            />
          )}

          {currentTab === 'ai-insights' && (
            <AIInsightsView
              insights={dashboardData.active_insights || []}
              fields={dashboardData.fields || []}
              onApplyInsight={handleApplyInsight}
              onNavigateToTab={setCurrentTab}
            />
          )}

          {currentTab === 'alerts' && (
            <AlertsView
              alerts={dashboardData.recent_alerts || []}
              fields={dashboardData.fields || []}
              sensors={dashboardData.sensors || []}
              onUpdateAlert={handleUpdateAlert}
            />
          )}

          {currentTab === 'reports' && (
            <AnalyticsReportsView fields={dashboardData.fields || []} />
          )}

          {currentTab === 'farm-mgmt' && (
            <FarmManagementView
              farms={farms}
              fields={dashboardData.fields || []}
              onAddField={handleAddField}
              onUpdateField={handleUpdateField}
              onDeleteField={handleDeleteField}
            />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onTriggerSimulationEvent={handleTriggerSimulationEvent}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
