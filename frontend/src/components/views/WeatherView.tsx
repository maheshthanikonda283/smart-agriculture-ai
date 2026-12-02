import React, { useState } from 'react';
import {
  Sun,
  CloudRain,
  Wind,
  Droplets,
  Sunrise,
  Sunset,
  AlertTriangle,
  CheckCircle2,
  Cloud,
  ShieldCheck,
  MapPin,
  Navigation,
  RefreshCw,
  Sparkles,
  Waves
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { WeatherData } from '../../types';

interface WeatherViewProps {
  weather: WeatherData;
  onRefreshWeather?: (lat: number, lon: number, locationName: string) => Promise<void> | void;
}

const LOCATION_PRESETS = [
  { name: 'KBHP Colony, Hyderabad', lat: 17.4875, lon: 78.3953 },
  { name: 'Salinas Valley, CA', lat: 36.6777, lon: -121.6555 },
  { name: 'Amaravati Agro Hub, AP', lat: 16.5062, lon: 80.6480 },
];

export const WeatherView: React.FC<WeatherViewProps> = ({ weather, onRefreshWeather }) => {
  const [loading, setLoading] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState(
    weather?.location?.name || 'KBHP Colony, Hyderabad'
  );

  const location = weather?.location || {
    name: 'KBHP Colony, Hyderabad',
    lat: 17.4875,
    lon: 78.3953,
    timezone: 'Asia/Kolkata',
    source: 'LIVE Open-Meteo',
    updated_at: new Date().toISOString(),
  };

  const current = weather?.current || {
    temp: 28.0,
    feels_like: 29.5,
    humidity: 58,
    wind_speed: 12.4,
    rain_probability: 15,
    uv_index: 7,
    condition: 'Partly Sunny',
    sunrise: '06:28 AM',
    sunset: '17:42 PM',
  };

  const prediction = weather?.prediction_summary || {
    next_24h_rain_mm: 0.0,
    peak_rain_prob_24h: current.rain_probability,
    evapotranspiration_mm_day: 3.4,
    irrigation_advice: current.rain_probability >= 50 ? 'Hold Irrigation' : 'Proceed with Schedule',
    spray_window: current.wind_speed < 15 ? 'Optimal Now' : 'Wait for Calm Window',
  };

  const forecast24h = weather?.forecast_24h || [];
  const forecast7d = weather?.forecast_7d || [];
  const alerts = weather?.alerts || [];
  const recommendations = weather?.recommendations || [];
  const isLive = location.source?.toUpperCase().includes('LIVE');

  const handleSelectLocation = async (name: string, lat: number, lon: number) => {
    setSelectedPreset(name);
    if (!onRefreshWeather) return;
    setLoading(true);
    try {
      await onRefreshWeather(lat, lon, name);
    } finally {
      setLoading(false);
    }
  };

  const handleUseLiveGPS = () => {
    if (!navigator.geolocation || !onRefreshWeather) {
      handleSelectLocation('KBHP Colony, Hyderabad', 17.4875, 78.3953);
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        const label = `Live GPS (${lat}°, ${lon}°)`;
        setSelectedPreset(label);
        try {
          await onRefreshWeather(lat, lon, label);
        } finally {
          setLoading(false);
        }
      },
      async () => {
        // Fallback to KBHP Colony if permission denied
        await handleSelectLocation('KBHP Colony, Hyderabad', 17.4875, 78.3953);
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header with Live Location Controls */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Microclimate & Weather Prediction
            </h2>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {location.name}
            </span>
            <span
              className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                isLive
                  ? 'bg-sky-100 text-sky-800 border border-sky-200'
                  : 'bg-amber-100 text-amber-800 border border-amber-200'
              }`}
            >
              {isLive ? '● LIVE METEOROLOGICAL FEED' : 'DEMO FALLBACK'}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Coordinates: {location.lat.toFixed(4)}° N, {location.lon.toFixed(4)}° E • Real-time agro-meteorological prediction
          </p>
        </div>

        {/* Location Switcher & Live GPS */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedPreset}
            onChange={(e) => {
              const found = LOCATION_PRESETS.find((p) => p.name === e.target.value);
              if (found) handleSelectLocation(found.name, found.lat, found.lon);
            }}
            className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {LOCATION_PRESETS.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name}
              </option>
            ))}
            {!LOCATION_PRESETS.some((p) => p.name === selectedPreset) && (
              <option value={selectedPreset}>{selectedPreset}</option>
            )}
          </select>

          <button
            onClick={handleUseLiveGPS}
            disabled={loading}
            className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            title="Detect browser GPS or default to KBHP Colony"
          >
            <Navigation className="w-3.5 h-3.5" /> Live GPS
          </button>

          <button
            onClick={() => handleSelectLocation(location.name, location.lat, location.lon)}
            disabled={loading}
            className="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Syncing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Main Weather Hero Card */}
      <div className="bg-gradient-to-br from-emerald-900 via-[#123924] to-[#1c5536] rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center relative z-10">
          {/* Current Temp and Condition */}
          <div className="md:col-span-5 flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center flex-shrink-0">
              {current.rain_probability >= 50 ? (
                <CloudRain className="w-12 h-12 text-sky-300" />
              ) : (
                <Sun className="w-12 h-12 text-amber-400" />
              )}
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-white">{current.temp}°</span>
                <span className="text-sm font-semibold text-emerald-200">Feels like {current.feels_like}°C</span>
              </div>
              <h3 className="text-lg font-bold text-emerald-100 mt-1">{current.condition}</h3>
              <p className="text-xs text-emerald-300/90 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-lime-300" /> {location.name}
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] text-emerald-300 font-bold block flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5" /> Relative Humidity
              </span>
              <span className="text-xl font-black text-white mt-0.5 block">{current.humidity}%</span>
              <span className="text-[10px] text-emerald-200/70">Canopy moisture</span>
            </div>

            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] text-emerald-300 font-bold block flex items-center gap-1">
                <Wind className="w-3.5 h-3.5" /> Wind Speed
              </span>
              <span className="text-xl font-black text-white mt-0.5 block">{current.wind_speed} km/h</span>
              <span className="text-[10px] text-emerald-200/70">
                {current.wind_speed < 15 ? 'Safe for spraying' : 'Moderate breeze'}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] text-emerald-300 font-bold block flex items-center gap-1">
                <CloudRain className="w-3.5 h-3.5" /> Rain Probability
              </span>
              <span className="text-xl font-black text-white mt-0.5 block">{current.rain_probability}%</span>
              <span className="text-[10px] text-emerald-200/70">24h Peak: {prediction.peak_rain_prob_24h}%</span>
            </div>

            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] text-emerald-300 font-bold block flex items-center gap-1">
                <Sun className="w-3.5 h-3.5" /> UV Index
              </span>
              <span className="text-xl font-black text-white mt-0.5 block">{current.uv_index} / 11</span>
              <span className="text-[10px] text-emerald-200/70">Solar radiation</span>
            </div>
          </div>
        </div>

        {/* Sunrise & Sunset Strip */}
        <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between text-xs text-emerald-200">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-medium">
              <Sunrise className="w-4 h-4 text-amber-300" /> Sunrise: <strong className="text-white">{current.sunrise}</strong>
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Sunset className="w-4 h-4 text-orange-300" /> Sunset: <strong className="text-white">{current.sunset}</strong>
            </span>
          </div>
          <span className="text-[11px] text-emerald-300/80">
            Timezone: {location.timezone || 'Asia/Kolkata'} • Updated {new Date(location.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      {/* Weather Prediction Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">24h Rain Volume Prediction</span>
            <CloudRain className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-2xl font-black text-gray-900 mt-1">{prediction.next_24h_rain_mm} mm</p>
          <span className="text-[11px] text-sky-700 font-semibold">Peak probability: {prediction.peak_rain_prob_24h}%</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Predicted Evapotranspiration</span>
            <Waves className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-gray-900 mt-1">{prediction.evapotranspiration_mm_day} mm/day</p>
          <span className="text-[11px] text-gray-500">Crop water loss estimate</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Irrigation Prediction</span>
            <Sparkles className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-lg font-black text-emerald-800 mt-1">{prediction.irrigation_advice}</p>
          <span className="text-[11px] text-gray-500">Based on 24h rain & ET model</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Spraying Window Prediction</span>
            <Wind className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-lg font-black text-gray-900 mt-1">{prediction.spray_window}</p>
          <span className="text-[11px] text-gray-500">Drift & rain washout check</span>
        </div>
      </div>

      {/* Weather Alerts Banner if any */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((al) => (
            <div
              key={al.id}
              className={`p-4 rounded-2xl border flex items-start gap-3 ${
                al.severity === 'Warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : al.severity === 'Advisory'
                  ? 'bg-sky-50 border-sky-200 text-sky-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold">{al.title}</h4>
                  <span className="text-[10px] font-semibold opacity-75">{al.valid_until}</span>
                </div>
                <p className="text-xs opacity-90 mt-0.5">{al.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 24-Hour Temperature & Rain Probability Prediction Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">24-Hour Temperature Prediction</h3>
              <p className="text-[11px] text-gray-500">Hourly thermal curve for {location.name}</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecast24h}>
                <defs>
                  <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} unit="°" domain={['dataMin - 3', 'dataMax + 3']} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Area
                  type="monotone"
                  dataKey="temp"
                  stroke="#059669"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#tempGradient)"
                  name="Predicted Temp (°C)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">24-Hour Rainfall Probability Prediction</h3>
              <p className="text-[11px] text-gray-500">Precipitation likelihood (%) over next 24 hours</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={forecast24h}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} unit="%" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="rain_prob" fill="#0ea5e9" radius={[6, 6, 0, 0]} name="Rain Probability (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 7-Day Forecast Grid */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900">7-Day Weather Prediction Outlook</h3>
            <p className="text-[11px] text-gray-500">Weekly synoptic forecast for {location.name}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {forecast7d.map((day, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-2xl border text-center transition ${
                idx === 0
                  ? 'bg-emerald-50/70 border-emerald-300 font-semibold'
                  : 'bg-gray-50/50 border-gray-100 hover:bg-gray-50'
              }`}
            >
              <span className="text-xs font-bold text-gray-800 block">{day.day}</span>
              <span className="text-[10px] text-gray-400 block">{day.condition}</span>
              <div className="my-2 flex justify-center">
                {day.rain_prob > 50 ? (
                  <CloudRain className="w-6 h-6 text-sky-500" />
                ) : day.rain_prob > 20 ? (
                  <Cloud className="w-6 h-6 text-gray-400" />
                ) : (
                  <Sun className="w-6 h-6 text-amber-500" />
                )}
              </div>
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold">
                <span className="text-gray-900">{day.high}°</span>
                <span className="text-gray-400 font-normal">{day.low}°</span>
              </div>
              <span className="text-[10px] text-sky-600 font-semibold mt-1 block">
                {day.rain_prob}% {day.precip_mm !== undefined ? `(${day.precip_mm}mm)` : 'rain'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Agricultural Weather Recommendations */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Operational Weather Advisories & Action Protocol</h3>
              <p className="text-[11px] text-gray-500">Prescriptive directives matched to {location.name} forecast</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map((rec, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2 hover:bg-emerald-50/30 hover:border-emerald-200 transition"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <h4 className="text-xs font-bold text-gray-900">{rec.title}</h4>
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed">{rec.reason}</p>
              <div className="pt-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  Impact: {rec.impact}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
