import { DashboardOverviewData, Farm, Field, Sensor, IrrigationZone, Alert, AIInsight, WeatherData, DiseaseDiagnosis, PesticideLocationsResponse } from '../types';

const API_BASE = '/api';

export const api = {
  async getOverview(): Promise<DashboardOverviewData> {
    const res = await fetch(`${API_BASE}/dashboard/overview`);
    if (!res.ok) throw new Error('Failed to fetch dashboard overview');
    return res.json();
  },

  async getFarms(): Promise<Farm[]> {
    const res = await fetch(`${API_BASE}/farms`);
    if (!res.ok) throw new Error('Failed to fetch farms');
    return res.json();
  },

  async createFarm(data: Partial<Farm>): Promise<Farm> {
    const res = await fetch(`${API_BASE}/farms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create farm');
    return res.json();
  },

  async getFields(farmId?: number): Promise<Field[]> {
    const url = farmId ? `${API_BASE}/fields?farm_id=${farmId}` : `${API_BASE}/fields`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch fields');
    return res.json();
  },

  async createField(data: Partial<Field>): Promise<Field> {
    const res = await fetch(`${API_BASE}/fields`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create field');
    return res.json();
  },

  async updateField(id: number, data: Partial<Field>): Promise<Field> {
    const res = await fetch(`${API_BASE}/fields/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update field');
    return res.json();
  },

  async deleteField(id: number): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/fields/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete field');
    return res.json();
  },

  async getSensors(fieldId?: number, type?: string): Promise<Sensor[]> {
    let url = `${API_BASE}/sensors`;
    const params = new URLSearchParams();
    if (fieldId) params.append('field_id', fieldId.toString());
    if (type) params.append('sensor_type', type);
    if (params.toString()) url += `?${params.toString()}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch sensors');
    return res.json();
  },

  async createSensor(data: Partial<Sensor>): Promise<Sensor> {
    const res = await fetch(`${API_BASE}/sensors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create sensor');
    return res.json();
  },

  async getIrrigationZones(): Promise<IrrigationZone[]> {
    const res = await fetch(`${API_BASE}/irrigation/zones`);
    if (!res.ok) throw new Error('Failed to fetch irrigation zones');
    return res.json();
  },

  async startIrrigation(zoneId: number, durationMinutes?: number) {
    const res = await fetch(`${API_BASE}/irrigation/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zone_id: zoneId, action: 'start', duration_minutes: durationMinutes }),
    });
    if (!res.ok) throw new Error('Failed to start irrigation');
    return res.json();
  },

  async stopIrrigation(zoneId: number) {
    const res = await fetch(`${API_BASE}/irrigation/stop`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zone_id: zoneId, action: 'stop' }),
    });
    if (!res.ok) throw new Error('Failed to stop irrigation');
    return res.json();
  },

  async updateIrrigationSettings(zoneId: number, settings: {
    action: string;
    moisture_threshold?: number;
    duration_minutes?: number;
    scheduled_time?: string;
  }) {
    const res = await fetch(`${API_BASE}/irrigation/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zone_id: zoneId, ...settings }),
    });
    if (!res.ok) throw new Error('Failed to update irrigation settings');
    return res.json();
  },

  async getWeather(lat: number = 17.4875, lon: number = 78.3953, locationName: string = 'KBHP Colony, Hyderabad'): Promise<WeatherData> {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lon: lon.toString(),
      location_name: locationName,
    });
    const res = await fetch(`${API_BASE}/weather?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch weather');
    return res.json();
  },

  async getPesticideLocations(lat: number = 17.4875, lon: number = 78.3953, locationName: string = 'KBHP Colony, Hyderabad'): Promise<PesticideLocationsResponse> {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lon: lon.toString(),
      location_name: locationName,
    });
    const res = await fetch(`${API_BASE}/pesticide-locations?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch nearby pesticide locations');
    return res.json();
  },

  async getAlerts(status?: string, severity?: string): Promise<Alert[]> {
    let url = `${API_BASE}/alerts`;
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (severity) params.append('severity', severity);
    if (params.toString()) url += `?${params.toString()}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch alerts');
    return res.json();
  },

  async updateAlert(alertId: number, action: 'acknowledge' | 'resolve' | 'snooze', snoozeMinutes?: number) {
    const res = await fetch(`${API_BASE}/alerts/${alertId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, snooze_minutes: snoozeMinutes }),
    });
    if (!res.ok) throw new Error('Failed to update alert');
    return res.json();
  },

  async getInsights(): Promise<AIInsight[]> {
    const res = await fetch(`${API_BASE}/insights`);
    if (!res.ok) throw new Error('Failed to fetch insights');
    return res.json();
  },

  async applyInsight(insightId: number) {
    const res = await fetch(`${API_BASE}/insights/${insightId}/apply`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to apply insight');
    return res.json();
  },

  async diagnoseDisease(cropName: string, imageBase64?: string, symptoms?: string): Promise<DiseaseDiagnosis> {
    const res = await fetch(`${API_BASE}/crop-health/diagnose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ crop_name: cropName, image_base64: imageBase64, symptoms }),
    });
    if (!res.ok) throw new Error('Failed to run crop diagnosis');
    return res.json();
  },

  async getAnalytics(range: string = '7d') {
    const res = await fetch(`${API_BASE}/analytics?time_range=${range}`);
    if (!res.ok) throw new Error('Failed to fetch analytics');
    return res.json();
  },

  async getSettings(): Promise<Record<string, string>> {
    const res = await fetch(`${API_BASE}/settings`);
    if (!res.ok) throw new Error('Failed to fetch settings');
    return res.json();
  },

  async updateSettings(settings: Record<string, string>) {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (!res.ok) throw new Error('Failed to update settings');
    return res.json();
  }
};
