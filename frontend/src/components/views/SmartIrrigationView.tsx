import React, { useState } from 'react';
import {
  Droplets,
  Play,
  Square,
  Calendar,
  Clock,
  Waves,
  Sliders,
  AlertCircle,
  CheckCircle2,
  TrendingDown,
  Info,
  X,
  Sparkles
} from 'lucide-react';
import { IrrigationZone, Field } from '../../types';

interface SmartIrrigationViewProps {
  zones: IrrigationZone[];
  fields: Field[];
  onStartIrrigation: (zoneId: number, durationMinutes?: number) => void;
  onStopIrrigation: (zoneId: number) => void;
  onToggleAutoMode: (zoneId: number) => void;
  onUpdateThreshold: (zoneId: number, threshold: number) => void;
}

export const SmartIrrigationView: React.FC<SmartIrrigationViewProps> = ({
  zones,
  fields,
  onStartIrrigation,
  onStopIrrigation,
  onToggleAutoMode,
  onUpdateThreshold,
}) => {
  const [confirmDialog, setConfirmDialog] = useState<{
    zoneId: number;
    action: 'start' | 'stop';
    zoneName: string;
    duration: number;
  } | null>(null);

  const [scheduleModalZone, setScheduleModalZone] = useState<IrrigationZone | null>(null);
  const [scheduleTime, setScheduleTime] = useState('06:00 AM');
  const [scheduleDuration, setScheduleDuration] = useState(30);

  const totalWaterToday = Math.round(zones.reduce((acc, z) => acc + z.water_usage_l, 0));
  const activePumpsCount = zones.filter((z) => z.pump_active).length;

  const handleConfirmAction = () => {
    if (!confirmDialog) return;
    if (confirmDialog.action === 'start') {
      onStartIrrigation(confirmDialog.zoneId, confirmDialog.duration);
    } else {
      onStopIrrigation(confirmDialog.zoneId);
    }
    setConfirmDialog(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Smart Drip & Sprinkler Automation Control
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
              Closed-Loop Soil Feedback
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Regulate precision root-zone solenoid valves, flow meters, and variable frequency drive (VFD) pressure pumps.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
            {activePumpsCount} of {zones.length} Pumps Flowing
          </span>
        </div>
      </div>

      {/* Top Telemetry Cards: Total Water, Active Pumps, Efficiency, Conservation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Cumulative Daily Flow</span>
            <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
              <Waves className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-gray-900">{totalWaterToday.toLocaleString()}</span>
            <span className="text-xs font-bold text-gray-500">Liters</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Live flow telemetry across 4 valve manifolds</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Irrigation Efficiency</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-emerald-700">94.2%</span>
            <span className="text-xs font-bold text-emerald-600">Sub-surface Drip</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Less than 5.8% lost to run-off & evaporation</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Water Conservation Mode</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-purple-700">-22.5%</span>
            <span className="text-xs font-bold text-purple-600">vs Benchmark</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Saved 420L this week via predictive rain hold</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Autonomous Auto-Hold</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-amber-600">Zone D</span>
            <span className="text-xs font-bold text-amber-600">Rain Pending</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Suspended cycle to absorb predicted rainfall</p>
        </div>
      </div>

      {/* 4 Irrigation Zones Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {zones.map((zone) => {
          const associatedField = fields.find((f) => f.id === zone.field_id);
          const moisture = associatedField ? associatedField.soil_moisture : 40.0;
          const isCriticalMoisture = moisture < zone.moisture_threshold;

          return (
            <div
              key={zone.id}
              className={`bg-white rounded-3xl p-6 border transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between ${
                zone.pump_active
                  ? 'border-cyan-400 ring-2 ring-cyan-100'
                  : isCriticalMoisture
                  ? 'border-amber-300'
                  : 'border-gray-200/80'
              }`}
            >
              <div>
                {/* Zone Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-gray-100 text-gray-800">
                      {zone.code}
                    </span>
                    <h3 className="text-base font-extrabold text-gray-900 mt-1">{zone.name}</h3>
                    <p className="text-xs text-gray-500">
                      Cultivar: <span className="font-semibold text-gray-700">{associatedField?.crop_name || 'Mixed'}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Auto Mode Switch */}
                    <button
                      onClick={() => onToggleAutoMode(zone.id)}
                      className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border transition cursor-pointer ${
                        zone.is_auto
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-gray-100 text-gray-700 border-gray-300'
                      }`}
                      title="Click to toggle between Automatic sensor-driven or Manual override"
                    >
                      {zone.is_auto ? 'AUTO ON' : 'MANUAL'}
                    </button>

                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                        zone.pump_active
                          ? 'bg-cyan-100 text-cyan-800 animate-pulse'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {zone.pump_active ? 'PUMP ACTIVE' : 'IDLE'}
                    </span>
                  </div>
                </div>

                {/* Soil Moisture Bar & Threshold Indicator */}
                <div className="my-5 p-4 rounded-2xl bg-gray-50/80 border border-gray-100 space-y-2">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-gray-500 font-medium">Real-time Soil Moisture:</span>
                      <span className={`text-xl font-black ml-2 ${isCriticalMoisture ? 'text-amber-600' : 'text-gray-900'}`}>
                        {moisture}%
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      Trigger Threshold: <span className="font-bold text-gray-800">{zone.moisture_threshold}%</span>
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden relative">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-500 ${
                        moisture < zone.moisture_threshold
                          ? 'bg-amber-500'
                          : moisture < 50
                          ? 'bg-emerald-500'
                          : 'bg-sky-500'
                      }`}
                      style={{ width: `${Math.min(100, (moisture / 65) * 100)}%` }}
                    />
                  </div>

                  {isCriticalMoisture && (
                    <div className="flex items-center gap-1.5 text-[11px] text-amber-700 pt-1 font-medium">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Moisture below {zone.moisture_threshold}% threshold. Irrigation cycle advised.
                    </div>
                  )}
                </div>

                {/* Water Meter & Cycle Times */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                    <span className="text-gray-400 block text-[10px] uppercase font-bold">Total Water Used</span>
                    <span className="text-base font-black text-gray-800 mt-0.5 block">
                      {Math.round(zone.water_usage_l).toLocaleString()} Liters
                    </span>
                    <span className="text-[10px] text-gray-400">Flow: {zone.pump_active ? '24 L/min' : '0 L/min'}</span>
                  </div>

                  <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                    <span className="text-gray-400 block text-[10px] uppercase font-bold">Cycle Duration</span>
                    <span className="text-base font-black text-gray-800 mt-0.5 block">
                      {zone.duration_minutes} Minutes
                    </span>
                    <span className="text-[10px] text-gray-400">Elapsed: {zone.elapsed_minutes}m</span>
                  </div>
                </div>

                {/* Schedules */}
                <div className="mt-3 space-y-1 text-xs text-gray-500">
                  <div className="flex justify-between">
                    <span>Last Irrigated:</span>
                    <span className="font-semibold text-gray-700">{zone.last_irrigated}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Next Scheduled:</span>
                    <span className="font-semibold text-emerald-700">{zone.next_scheduled}</span>
                  </div>
                </div>
              </div>

              {/* Action Controls */}
              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center gap-2">
                {zone.pump_active ? (
                  <button
                    onClick={() =>
                      setConfirmDialog({
                        zoneId: zone.id,
                        action: 'stop',
                        zoneName: zone.name,
                        duration: zone.duration_minutes,
                      })
                    }
                    className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" /> Stop Irrigation
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      setConfirmDialog({
                        zoneId: zone.id,
                        action: 'start',
                        zoneName: zone.name,
                        duration: zone.duration_minutes,
                      })
                    }
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950/10 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" /> Start Irrigation
                  </button>
                )}

                <button
                  onClick={() => setScheduleModalZone(zone)}
                  className="px-3 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition flex items-center gap-1 cursor-pointer"
                  title="Configure Schedule & Threshold"
                >
                  <Calendar className="w-3.5 h-3.5" /> Schedule
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmation Dialog */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
              <Droplets className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-base font-black text-gray-900">
                {confirmDialog.action === 'start' ? 'Initiate Irrigation Cycle?' : 'Halt Active Irrigation?'}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {confirmDialog.action === 'start'
                  ? `This will open the solenoid valve in ${confirmDialog.zoneName} for ${confirmDialog.duration} minutes, delivering approx ${confirmDialog.duration * 24} Liters of water.`
                  : `Are you sure you want to stop the pump in ${confirmDialog.zoneName}? Soil moisture will cease rising.`}
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setConfirmDialog(null)}
                className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className={`flex-1 py-2.5 rounded-xl text-white font-bold text-xs transition shadow-md cursor-pointer ${
                  confirmDialog.action === 'start'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {confirmDialog.action === 'start' ? 'Confirm & Start' : 'Halt Pump'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule & Threshold Configuration Modal */}
      {scheduleModalZone && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-black text-gray-900">
                  Configure Schedule: {scheduleModalZone.name}
                </h3>
                <p className="text-xs text-gray-500">Auto-irrigation threshold and repeating cycle</p>
              </div>
              <button
                onClick={() => setScheduleModalZone(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-700 font-bold mb-1">Moisture Threshold (%)</label>
                <input
                  type="range"
                  min="25"
                  max="55"
                  defaultValue={scheduleModalZone.moisture_threshold}
                  onChange={(e) => onUpdateThreshold(scheduleModalZone.id, Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
                <div className="flex justify-between text-[11px] text-gray-500 mt-1">
                  <span>Dry (25%)</span>
                  <span className="font-bold text-emerald-700">{scheduleModalZone.moisture_threshold}% (Auto triggers below this)</span>
                  <span>Wet (55%)</span>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Default Duration (Minutes)</label>
                <input
                  type="number"
                  min="10"
                  max="90"
                  value={scheduleDuration}
                  onChange={(e) => setScheduleDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Scheduled Start Time</label>
                <input
                  type="text"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  onClick={() => setScheduleModalZone(null)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    alert(`Updated schedule for ${scheduleModalZone.name} to ${scheduleTime} (${scheduleDuration}m)`);
                    setScheduleModalZone(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition cursor-pointer"
                >
                  Save Schedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
