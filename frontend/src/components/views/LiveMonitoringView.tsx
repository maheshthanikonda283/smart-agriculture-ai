import React, { useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Layers,
  Thermometer,
  Droplets,
  Activity,
  Sun,
  Wind,
  CloudRain,
  Eye,
  CheckCircle2,
  AlertCircle,
  X,
  Play,
  Square
} from 'lucide-react';
import { Field, Sensor, IrrigationZone } from '../../types';

interface LiveMonitoringViewProps {
  fields: Field[];
  sensors: Sensor[];
  zones: IrrigationZone[];
  ambientTemp: number;
  ambientHumidity: number;
  rainProbability: number;
  onStartIrrigation: (zoneId: number) => void;
  onStopIrrigation: (zoneId: number) => void;
}

type MapLayer = 'health' | 'moisture' | 'temp' | 'irrigation' | 'ndvi';

export const LiveMonitoringView: React.FC<LiveMonitoringViewProps> = ({
  fields,
  sensors,
  zones,
  ambientTemp,
  ambientHumidity,
  rainProbability,
  onStartIrrigation,
  onStopIrrigation,
}) => {
  const [activeLayer, setActiveLayer] = useState<MapLayer>('health');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [selectedField, setSelectedField] = useState<Field | null>(fields[0] || null);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.2, 2.0));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.2, 0.7));
  const handleResetZoom = () => setZoomLevel(1);

  const getCropPhoto = (cropName: string) => {
    const name = cropName.toLowerCase();
    if (name.includes('mango')) return '/crops/mango.svg';
    if (name.includes('peanut') || name.includes('groundnut')) return '/crops/peanut.svg';
    if (name.includes('tomato')) return '/crops/tomato.jpg';
    if (name.includes('pepper')) return '/crops/pepper.jpg';
    if (name.includes('wheat')) return '/crops/wheat.jpg';
    if (name.includes('corn') || name.includes('maize')) return '/crops/corn.jpg';
    if (name.includes('strawberr') || name.includes('berry')) return '/crops/strawberry.jpg';
    if (name.includes('soy')) return '/crops/soybean.jpg';
    if (name.includes('grape') || name.includes('vine')) return '/crops/grape.svg';
    return '/crops/mango.svg';
  };

  // Determine field color based on layer
  const getFieldFill = (f: Field) => {
    switch (activeLayer) {
      case 'health':
        if (f.health_score >= 92) return '#10b981'; // emerald
        if (f.health_score >= 82) return '#84cc16'; // lime
        if (f.health_score >= 75) return '#f59e0b'; // amber
        return '#ef4444'; // red
      case 'moisture':
        if (f.soil_moisture >= 45) return '#0284c7'; // deep sky
        if (f.soil_moisture >= 38) return '#0ea5e9'; // sky
        if (f.soil_moisture >= 33) return '#38bdf8'; // light sky
        return '#f97316'; // dry orange
      case 'temp':
        if (f.soil_temp > 24) return '#f97316';
        if (f.soil_temp > 21) return '#fbbf24';
        return '#34d399';
      case 'irrigation':
        const zone = zones.find((z) => z.field_id === f.id);
        if (zone?.pump_active) return '#06b6d4'; // cyan active
        return '#64748b'; // slate idle
      case 'ndvi':
        if (f.ndvi >= 0.8) return '#047857'; // dark green
        if (f.ndvi >= 0.7) return '#10b981';
        return '#eab308';
      default:
        return '#10b981';
    }
  };

  // Find associated irrigation zone
  const currentZone = selectedField
    ? zones.find((z) => z.field_id === selectedField.id)
    : null;

  // Find field sensors
  const fieldSensors = selectedField
    ? sensors.filter((s) => s.field_id === selectedField.id)
    : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header & Layer Toolbar */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 tracking-tight flex items-center gap-2">
            Interactive Geospatial Farm Layout
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              Vector SVG GIS
            </span>
          </h2>
          <p className="text-xs text-gray-500">
            Click on any crop sector to inspect microclimate telemetry, soil dynamics, and pump controls.
          </p>
        </div>

        {/* Map Layer Switchers */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-gray-100 rounded-xl">
          <button
            onClick={() => setActiveLayer('health')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeLayer === 'health'
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-emerald-600" />
            Crop Health
          </button>
          <button
            onClick={() => setActiveLayer('moisture')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeLayer === 'moisture'
                ? 'bg-white text-sky-800 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Droplets className="w-3.5 h-3.5 text-sky-600" />
            Soil Moisture
          </button>
          <button
            onClick={() => setActiveLayer('temp')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeLayer === 'temp'
                ? 'bg-white text-amber-800 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5 text-amber-600" />
            Soil Temp
          </button>
          <button
            onClick={() => setActiveLayer('irrigation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeLayer === 'irrigation'
                ? 'bg-white text-cyan-800 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-cyan-600" />
            Irrigation Lines
          </button>
          <button
            onClick={() => setActiveLayer('ndvi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeLayer === 'ndvi'
                ? 'bg-white text-emerald-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-lime-600" />
            NDVI Index
          </button>
        </div>
      </div>

      {/* Main Grid: Interactive Map (Left) & Inspector (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Map Canvas */}
        <div className="lg:col-span-8 bg-[#0b2214] rounded-3xl p-6 border border-[#164329] shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[520px]">
          {/* Zoom and Map Controls Floating Bar */}
          <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 p-1 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 shadow-lg">
            <button
              onClick={handleZoomIn}
              className="p-1.5 text-gray-200 hover:text-white hover:bg-white/10 rounded-lg transition cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-1.5 text-gray-200 hover:text-white hover:bg-white/10 rounded-lg transition cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetZoom}
              className="p-1.5 text-gray-200 hover:text-white hover:bg-white/10 rounded-lg transition cursor-pointer"
              title="Reset Zoom"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <span className="text-[10px] text-emerald-400 font-bold px-1.5">
              {Math.round(zoomLevel * 100)}%
            </span>
          </div>

          {/* Map Layer Legend */}
          <div className="absolute top-4 left-4 z-20 flex items-center gap-2 p-2 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 text-white text-xs">
            <span className="text-[10px] font-bold uppercase text-emerald-400">
              Active Layer: {activeLayer}
            </span>
            <div className="flex items-center gap-1 text-[10px]">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> High/Safe
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ml-1" /> Moderate
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ml-1" /> Attention
            </div>
          </div>

          {/* SVG Visual Farm Layout */}
          <div className="w-full flex-1 flex items-center justify-center overflow-hidden py-4">
            <div
              style={{
                transform: `scale(${zoomLevel})`,
                transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="w-full max-w-[780px] aspect-[16/10] relative select-none"
            >
              <svg viewBox="0 0 780 620" className="w-full h-full drop-shadow-2xl">
                {/* Background Farm Boundary */}
                <rect
                  x="10"
                  y="10"
                  width="760"
                  height="600"
                  rx="24"
                  fill="#0e2a1b"
                  stroke="#1c5536"
                  strokeWidth="3"
                  strokeDasharray="6,4"
                />

                {/* Irrigation Piping Network Lines */}
                <path
                  d="M 140 30 L 140 480 M 380 30 L 380 480 M 630 30 L 630 480 M 30 170 L 750 170 M 30 340 L 750 340"
                  stroke="#0284c7"
                  strokeWidth="1.5"
                  strokeOpacity="0.3"
                  fill="none"
                />

                {/* Interactive Field Blocks */}
                {fields.map((f) => {
                  const coords = (f.svg_coords || '30,30,220,130').split(',').map(Number);
                  const [x, y, w, h] = coords;
                  const isSelected = selectedField?.id === f.id;
                  const fillColor = getFieldFill(f);
                  const zone = zones.find((z) => z.field_id === f.id);

                  return (
                    <g
                      key={f.id}
                      onClick={() => setSelectedField(f)}
                      className="cursor-pointer transition-all duration-200 group"
                    >
                      {/* Field Fill */}
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        rx="16"
                        fill={fillColor}
                        fillOpacity={isSelected ? 0.85 : 0.45}
                        stroke={isSelected ? '#ffffff' : '#34d399'}
                        strokeWidth={isSelected ? 3.5 : 1.5}
                        className="transition-all duration-200 group-hover:fill-opacity-70"
                      />

                      {/* Animated Water Spray if Pump is Active */}
                      {zone?.pump_active && (
                        <g>
                          <circle
                            cx={x + w / 2}
                            cy={y + h / 2}
                            r="28"
                            fill="none"
                            stroke="#38bdf8"
                            strokeWidth="2"
                            className="animate-ping origin-center"
                            opacity="0.6"
                          />
                          <circle
                            cx={x + w / 2}
                            cy={y + h / 2}
                            r="12"
                            fill="#0284c7"
                            opacity="0.9"
                          />
                        </g>
                      )}

                      {/* Field Labels */}
                      <text
                        x={x + 14}
                        y={y + 26}
                        fill="#ffffff"
                        fontSize="13"
                        fontWeight="bold"
                        fontFamily="sans-serif"
                      >
                        {f.zone_code}
                      </text>
                      <text
                        x={x + 14}
                        y={y + 44}
                        fill="#d1fae5"
                        fontSize="11"
                        fontWeight="500"
                        fontFamily="sans-serif"
                      >
                        {f.crop_name}
                      </text>

                      {/* Metric Badges inside field */}
                      <rect
                        x={x + 14}
                        y={y + h - 34}
                        width="80"
                        height="20"
                        rx="6"
                        fill="#000000"
                        fillOpacity="0.45"
                      />
                      <text
                        x={x + 20}
                        y={y + h - 20}
                        fill="#a7f3d0"
                        fontSize="10"
                        fontWeight="bold"
                        fontFamily="sans-serif"
                      >
                        Health {f.health_score}%
                      </text>

                      <rect
                        x={x + 100}
                        y={y + h - 34}
                        width="70"
                        height="20"
                        rx="6"
                        fill="#000000"
                        fillOpacity="0.45"
                      />
                      <text
                        x={x + 106}
                        y={y + h - 20}
                        fill="#7dd3fc"
                        fontSize="10"
                        fontWeight="bold"
                        fontFamily="sans-serif"
                      >
                        {f.soil_moisture}% Moist
                      </text>

                      {/* Sensor Pin Markers */}
                      <circle
                        cx={x + w - 24}
                        cy={y + 24}
                        r="6"
                        fill={f.status === 'Needs Attention' ? '#ef4444' : '#10b981'}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Bottom Live Environmental Overlay Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-3 border-t border-[#18492c]">
            <div className="p-2 rounded-xl bg-[#0e2c1b] border border-[#1b5030] text-center">
              <span className="text-[10px] text-emerald-400 block font-semibold">Ambient Temp</span>
              <span className="text-sm font-bold text-white">{ambientTemp}°C</span>
            </div>
            <div className="p-2 rounded-xl bg-[#0e2c1b] border border-[#1b5030] text-center">
              <span className="text-[10px] text-emerald-400 block font-semibold">Humidity</span>
              <span className="text-sm font-bold text-white">{ambientHumidity}%</span>
            </div>
            <div className="p-2 rounded-xl bg-[#0e2c1b] border border-[#1b5030] text-center">
              <span className="text-[10px] text-emerald-400 block font-semibold">Rain Probability</span>
              <span className="text-sm font-bold text-white">{rainProbability}%</span>
            </div>
            <div className="p-2 rounded-xl bg-[#0e2c1b] border border-[#1b5030] text-center">
              <span className="text-[10px] text-emerald-400 block font-semibold">Light Intensity</span>
              <span className="text-sm font-bold text-white">860 µmol</span>
            </div>
            <div className="p-2 rounded-xl bg-[#0e2c1b] border border-[#1b5030] text-center">
              <span className="text-[10px] text-emerald-400 block font-semibold">Wind Speed</span>
              <span className="text-sm font-bold text-white">12.4 km/h</span>
            </div>
            <div className="p-2 rounded-xl bg-[#0e2c1b] border border-[#1b5030] text-center">
              <span className="text-[10px] text-emerald-400 block font-semibold">Precipitation</span>
              <span className="text-sm font-bold text-white">0.0 mm</span>
            </div>
            <div className="p-2 rounded-xl bg-[#0e2c1b] border border-[#1b5030] text-center">
              <span className="text-[10px] text-emerald-400 block font-semibold">Average pH</span>
              <span className="text-sm font-bold text-white">6.5 pH</span>
            </div>
          </div>
        </div>

        {/* Selected Field Telemetry Inspection Drawer (Right) */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-gray-200/80 shadow-sm flex flex-col justify-between">
          {selectedField ? (
            <div className="space-y-5">
              {/* Live Crop Photo Banner */}
              <div className="relative h-40 w-full rounded-2xl overflow-hidden border border-gray-200 shadow-sm group">
                <img
                  src={getCropPhoto(selectedField.crop_name)}
                  alt={selectedField.crop_name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/90 text-white backdrop-blur-sm">
                    {selectedField.zone_code}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full backdrop-blur-sm ${
                      selectedField.status === 'Healthy'
                        ? 'bg-emerald-100/95 text-emerald-900'
                        : selectedField.status === 'Needs Attention'
                        ? 'bg-rose-500/95 text-white animate-pulse'
                        : 'bg-amber-100/95 text-amber-900'
                    }`}
                  >
                    {selectedField.status}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="text-base font-black leading-tight drop-shadow">
                    {selectedField.name}
                  </h3>
                  <p className="text-[11px] text-emerald-200 font-medium mt-0.5">
                    Cultivar: <span className="text-white font-semibold">{selectedField.crop_name}</span> • {selectedField.area_acres} acres
                  </p>
                </div>
              </div>

              {/* Crop Growth & Yield Card */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 font-medium">Growth Phase:</span>
                  <span className="font-bold text-gray-900">{selectedField.crop_stage}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 font-medium">Est. Harvest:</span>
                  <span className="font-bold text-emerald-700">{selectedField.harvest_date}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 font-medium">Forecasted Yield:</span>
                  <span className="font-bold text-gray-900">{selectedField.estimated_yield_tons} Metric Tons</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 font-medium">Soil Substrate:</span>
                  <span className="font-semibold text-gray-700">{selectedField.soil_type}</span>
                </div>
              </div>

              {/* Multi-Telemetry Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                  <span className="text-[11px] font-bold text-emerald-800">Health Index</span>
                  <p className="text-xl font-black text-emerald-950 mt-0.5">{selectedField.health_score}%</p>
                  <span className="text-[10px] text-emerald-600 font-medium">NDVI: {selectedField.ndvi}</span>
                </div>

                <div className="p-3 rounded-xl bg-sky-50/60 border border-sky-100">
                  <span className="text-[11px] font-bold text-sky-800">Soil Moisture</span>
                  <p className="text-xl font-black text-sky-950 mt-0.5">{selectedField.soil_moisture}%</p>
                  <span className="text-[10px] text-sky-600 font-medium">Min Threshold: 35.0%</span>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-100">
                  <span className="text-[11px] font-bold text-amber-800">Soil Temperature</span>
                  <p className="text-xl font-black text-amber-950 mt-0.5">{selectedField.soil_temp}°C</p>
                  <span className="text-[10px] text-amber-600 font-medium">Safe band 16-28°C</span>
                </div>

                <div className="p-3 rounded-xl bg-purple-50/60 border border-purple-100">
                  <span className="text-[11px] font-bold text-purple-800">Electrochemical pH</span>
                  <p className="text-xl font-black text-purple-950 mt-0.5">{selectedField.soil_ph}</p>
                  <span className="text-[10px] text-purple-600 font-medium">Optimal root acidity</span>
                </div>
              </div>

              {/* Connected Sensors in this Field */}
              <div>
                <h4 className="text-xs font-bold text-gray-800 mb-2">Deployed IoT Telemetry Nodes</h4>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {fieldSensors.length === 0 ? (
                    <p className="text-xs text-gray-400">No standalone sensors linked directly.</p>
                  ) : (
                    fieldSensors.map((sensor) => (
                      <div
                        key={sensor.id}
                        className="p-2 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-gray-800">{sensor.name}</span>
                          <span className="text-[10px] text-gray-400 block">{sensor.sensor_code} • {sensor.sensor_type}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-extrabold text-emerald-700">
                            {sensor.current_reading} {sensor.unit}
                          </span>
                          <span className="text-[9px] text-gray-400 block">{sensor.signal_strength}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Irrigation Control Section */}
              {currentZone && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-emerald-950">Zone Solenoid: {currentZone.name}</h4>
                      <p className="text-[11px] text-emerald-700">
                        Mode: {currentZone.is_auto ? 'Automatic Auto-Drip' : 'Manual Precision'}
                      </p>
                    </div>
                    {currentZone.pump_active ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold animate-pulse">
                        PUMP ON
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 text-[10px] font-bold">
                        STANDBY
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {currentZone.pump_active ? (
                      <button
                        onClick={() => onStopIrrigation(currentZone.id)}
                        className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5" /> Emergency Halt Pump
                      </button>
                    ) : (
                      <button
                        onClick={() => onStartIrrigation(currentZone.id)}
                        className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" /> Start Field Drip (25 min)
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-24 text-center text-gray-400 text-xs">
              Select a field from the map layout to inspect telemetry.
            </div>
          )}
        </div>
      </div>

      {/* Field Crop Photo Strip */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Live Sector Crop Gallery</h3>
            <p className="text-[11px] text-gray-500">Click any crop card to focus and inspect its live field telemetry</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {fields.map((f) => {
            const isSelected = selectedField?.id === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setSelectedField(f)}
                className={`group rounded-2xl overflow-hidden border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-emerald-600 ring-2 ring-emerald-200 shadow-md'
                    : 'border-gray-200 hover:border-emerald-400'
                }`}
              >
                <div className="relative h-20 w-full overflow-hidden">
                  <img
                    src={getCropPhoto(f.crop_name)}
                    alt={f.crop_name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <span className="absolute top-1.5 left-1.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-black/60 text-white">
                    {f.zone_code}
                  </span>
                </div>
                <div className="p-2 bg-white">
                  <p className="text-[11px] font-bold text-gray-900 truncate">{f.crop_name}</p>
                  <p className="text-[10px] text-emerald-700 font-semibold">{f.health_score}% • {f.soil_moisture}%</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
