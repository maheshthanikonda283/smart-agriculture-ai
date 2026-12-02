import React, { useState } from 'react';
import {
  Cpu,
  Search,
  Filter,
  Plus,
  Sliders,
  BatteryCharging,
  Wifi,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  Sparkles,
  X,
  History,
  TrendingUp
} from 'lucide-react';
import { Sensor, Field } from '../../types';

interface SensorsViewProps {
  sensors: Sensor[];
  fields: Field[];
  onAddSensor: (sensor: Partial<Sensor>) => void;
}

export const SensorsView: React.FC<SensorsViewProps> = ({ sensors, fields, onAddSensor }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedSensor, setSelectedSensor] = useState<Sensor | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState<Sensor | null>(null);

  // New Sensor Form State
  const [newSensorCode, setNewSensorCode] = useState('');
  const [newSensorName, setNewSensorName] = useState('');
  const [newSensorType, setNewSensorType] = useState<Sensor['sensor_type']>('Soil Moisture');
  const [newSensorFieldId, setNewSensorFieldId] = useState<number>(fields[0]?.id || 1);
  const [newMinSafe, setNewMinSafe] = useState(30);
  const [newMaxSafe, setNewMaxSafe] = useState(60);

  // Filtered sensors
  const filteredSensors = sensors.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.sensor_code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'All' || s.sensor_type === selectedType;
    const matchesStatus = selectedStatus === 'All' || s.status === selectedStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Normal':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Warning':
        return 'bg-amber-100 text-amber-800 border-amber-200 animate-pulse';
      case 'Critical':
        return 'bg-rose-100 text-rose-800 border-rose-200 animate-bounce';
      case 'Offline':
        return 'bg-gray-200 text-gray-700 border-gray-300';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleCreateSensor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSensorCode || !newSensorName) return;

    const unitMap: Record<string, string> = {
      'Soil Moisture': '%',
      'Soil Temperature': '°C',
      'Soil pH': 'pH',
      'NPK Levels': 'mg/kg',
      'Ambient Weather': '°C',
      'Light Intensity': 'µmol/m²s',
    };

    onAddSensor({
      sensor_code: newSensorCode,
      name: newSensorName,
      sensor_type: newSensorType,
      field_id: Number(newSensorFieldId),
      current_reading: newSensorType === 'Soil Moisture' ? 42.0 : (newSensorType === 'Soil pH' ? 6.5 : 24.0),
      unit: unitMap[newSensorType] || '%',
      min_safe: Number(newMinSafe),
      max_safe: Number(newMaxSafe),
      status: 'Normal',
      battery_pct: 98,
      signal_strength: 'Excellent',
    });

    setShowAddModal(false);
    setNewSensorCode('');
    setNewSensorName('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header & Action Controls */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Soil & IoT Sensor Fleet Monitoring
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              LoRaWAN & MQTT
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
              DEMO SIMULATOR
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Real-time wireless telemetry mesh spanning 20 physical probe nodes across all cultivation sectors.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md shadow-emerald-950/20 transition flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Deploy New Sensor
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sensor code or name..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-gray-700"
          >
            <option value="All">All Sensor Types</option>
            <option value="Soil Moisture">Soil Moisture</option>
            <option value="Soil Temperature">Soil Temperature</option>
            <option value="Soil pH">Soil pH</option>
            <option value="NPK Levels">NPK Levels</option>
            <option value="Ambient Weather">Ambient Weather</option>
            <option value="Light Intensity">Light Intensity</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-gray-700"
          >
            <option value="All">All Statuses</option>
            <option value="Normal">Normal (Active)</option>
            <option value="Warning">Warning (Low/High)</option>
            <option value="Offline">Offline</option>
          </select>
        </div>
      </div>

      {/* Sensor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredSensors.map((sensor) => {
          const associatedField = fields.find((f) => f.id === sensor.field_id);
          const isWarning = sensor.status === 'Warning';
          const isOffline = sensor.status === 'Offline';

          return (
            <div
              key={sensor.id}
              className={`bg-white rounded-2xl p-4 border transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between ${
                isWarning
                  ? 'border-amber-300 ring-1 ring-amber-200'
                  : isOffline
                  ? 'border-gray-300 bg-gray-50/50 opacity-75'
                  : 'border-gray-200/80 hover:border-emerald-300'
              }`}
            >
              <div>
                {/* Card Top: Code & Status Badge */}
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-gray-100 text-gray-800 tracking-wider">
                      {sensor.sensor_code}
                    </span>
                    <h3 className="text-xs font-bold text-gray-900 mt-1 line-clamp-1">{sensor.name}</h3>
                    <p className="text-[10px] text-gray-500 truncate">
                      {associatedField ? associatedField.name : 'Unassigned Sector'}
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(sensor.status)}`}>
                    {sensor.status}
                  </span>
                </div>

                {/* Center Big Reading */}
                <div className="my-4 p-3 rounded-xl bg-gray-50/80 border border-gray-100 flex items-baseline justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 block">
                      {sensor.sensor_type}
                    </span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className={`text-2xl font-black ${isOffline ? 'text-gray-400' : 'text-gray-900'}`}>
                        {isOffline ? '--' : sensor.current_reading}
                      </span>
                      <span className="text-xs font-bold text-gray-500">{sensor.unit}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[9px] text-gray-400 block font-medium">Safe Bounds</span>
                    <span className="text-[11px] font-semibold text-gray-700">
                      {sensor.min_safe} - {sensor.max_safe} {sensor.unit}
                    </span>
                  </div>
                </div>

                {/* Telemetry metadata: Battery, Signal, Last updated */}
                <div className="space-y-1.5 text-[11px] text-gray-500">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <BatteryCharging className="w-3.5 h-3.5 text-emerald-600" /> Battery
                    </span>
                    <span className="font-semibold text-gray-800">{sensor.battery_pct}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Wifi className="w-3.5 h-3.5 text-sky-600" /> Signal
                    </span>
                    <span className="font-semibold text-gray-800">{sensor.signal_strength}</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Updated
                    </span>
                    <span>{new Date(sensor.last_updated).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer Buttons */}
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-2">
                <button
                  onClick={() => setSelectedSensor(sensor)}
                  className="flex-1 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <History className="w-3 h-3" /> Telemetry History
                </button>
                <button
                  onClick={() => setShowConfigModal(sensor)}
                  className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs transition cursor-pointer"
                  title="Configure Sensor Thresholds"
                >
                  <Sliders className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sensor Detail History Modal */}
      {selectedSensor && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  {selectedSensor.sensor_code}
                </span>
                <h3 className="text-base font-black text-gray-900 mt-1">{selectedSensor.name}</h3>
                <p className="text-xs text-gray-500">{selectedSensor.sensor_type} • Mesh Telemetry</p>
              </div>
              <button
                onClick={() => setSelectedSensor(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Reading Highlight */}
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex items-center justify-between">
              <div>
                <span className="text-xs text-emerald-800 font-semibold">Latest Synchronized Value</span>
                <p className="text-3xl font-black text-emerald-950 mt-0.5">
                  {selectedSensor.current_reading} {selectedSensor.unit}
                </p>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getStatusBadge(selectedSensor.status)}`}>
                {selectedSensor.status}
              </span>
            </div>

            {/* Simulated 24H telemetry stream list */}
            <div>
              <h4 className="text-xs font-bold text-gray-800 mb-2">24-Hour LoRa Telemetry Packets</h4>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {[1, 2, 3, 4, 5, 6].map((i) => {
                  const pastTime = new Date(Date.now() - i * 3600 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  const val = (selectedSensor.current_reading + (Math.sin(i) * 1.5)).toFixed(1);
                  return (
                    <div key={i} className="p-2 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                      <span className="text-gray-500 font-medium">{pastTime}</span>
                      <span className="font-bold text-gray-900">{val} {selectedSensor.unit}</span>
                      <span className="text-[10px] text-emerald-700 font-semibold">Checksum Valid</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => setSelectedSensor(null)}
              className="w-full py-2.5 rounded-xl bg-gray-900 text-white font-bold text-xs hover:bg-gray-800 transition cursor-pointer"
            >
              Close History View
            </button>
          </div>
        </div>
      )}

      {/* Add Sensor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-black text-gray-900">Provision New IoT Telemetry Node</h3>
                <p className="text-xs text-gray-500">Configure device credentials & sector placement</p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSensor} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-700 font-bold mb-1">Sensor Code / EUI</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SM-09"
                  value={newSensorCode}
                  onChange={(e) => setNewSensorCode(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Device Descriptive Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. South Ridge Moisture Transducer"
                  value={newSensorName}
                  onChange={(e) => setNewSensorName(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Sensor Modality</label>
                  <select
                    value={newSensorType}
                    onChange={(e) => setNewSensorType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  >
                    <option value="Soil Moisture">Soil Moisture</option>
                    <option value="Soil Temperature">Soil Temperature</option>
                    <option value="Soil pH">Soil pH</option>
                    <option value="NPK Levels">NPK Levels</option>
                    <option value="Ambient Weather">Ambient Weather</option>
                    <option value="Light Intensity">Light Intensity</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 font-bold mb-1">Target Sector Field</label>
                  <select
                    value={newSensorFieldId}
                    onChange={(e) => setNewSensorFieldId(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  >
                    {fields.map((f) => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Min Safe Threshold</label>
                  <input
                    type="number"
                    value={newMinSafe}
                    onChange={(e) => setNewMinSafe(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Max Safe Threshold</label>
                  <input
                    type="number"
                    value={newMaxSafe}
                    onChange={(e) => setNewMaxSafe(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition cursor-pointer"
                >
                  Deploy Node
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Configure Sensor Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Configure {showConfigModal.sensor_code}</h3>
                <p className="text-xs text-gray-500">Calibration and telemetry bounds</p>
              </div>
              <button
                onClick={() => setShowConfigModal(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Threshold Minimum ({showConfigModal.unit})</label>
                <input
                  type="number"
                  defaultValue={showConfigModal.min_safe}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Threshold Maximum ({showConfigModal.unit})</label>
                <input
                  type="number"
                  defaultValue={showConfigModal.max_safe}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>
              <button
                onClick={() => {
                  alert(`Sensor ${showConfigModal.sensor_code} updated successfully!`);
                  setShowConfigModal(null);
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition cursor-pointer"
              >
                Save Calibration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
