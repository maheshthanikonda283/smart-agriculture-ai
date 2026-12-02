import React, { useState } from 'react';
import {
  Settings,
  Sliders,
  Bell,
  Cpu,
  Droplets,
  Sparkles,
  RefreshCw,
  Check,
  ShieldCheck,
  Zap,
  RotateCcw
} from 'lucide-react';

interface SettingsViewProps {
  settings: Record<string, string>;
  onSaveSettings: (settings: Record<string, string>) => void;
  onTriggerSimulationEvent: (eventType: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onTriggerSimulationEvent,
}) => {
  const [units, setUnits] = useState(settings.units || 'metric');
  const [updateInterval, setUpdateInterval] = useState(settings.update_interval_sec || '3');
  const [aiConfidence, setAiConfidence] = useState(settings.ai_confidence_threshold || '85');
  const [notifications, setNotifications] = useState(settings.notifications_enabled !== 'false');
  const [irrigationAuto, setIrrigationAuto] = useState(settings.irrigation_auto_mode !== 'false');
  const [demoMode, setDemoMode] = useState(settings.demo_mode !== 'false');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = () => {
    onSaveSettings({
      units,
      update_interval_sec: updateInterval,
      ai_confidence_threshold: aiConfidence,
      notifications_enabled: String(notifications),
      irrigation_auto_mode: String(irrigationAuto),
      demo_mode: String(demoMode),
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              System Configuration & Telemetry Preferences
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              Master Controls
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Tune agronomic decision models, MQTT broker polling frequencies, and measurement units.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md shadow-emerald-950/20 transition flex items-center gap-2 cursor-pointer"
        >
          {savedSuccess ? (
            <>
              <Check className="w-4 h-4 text-lime-300" /> Settings Saved!
            </>
          ) : (
            'Save Preferences'
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General & Measurement Units */}
        <div className="bg-white rounded-3xl p-6 border border-gray-200/80 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">General & Measurement Units</h3>
              <p className="text-xs text-gray-500">Configure display standard across charts and meters</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-gray-700 font-bold mb-2">Unit System</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setUnits('metric')}
                  className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                    units === 'metric'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold'
                      : 'bg-gray-50 border-gray-200 text-gray-700'
                  }`}
                >
                  <span className="block font-extrabold">Metric Standard</span>
                  <span className="text-[11px] text-gray-500">Celsius (°C), Liters (L), Hectares/Acres</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUnits('imperial')}
                  className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                    units === 'imperial'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold'
                      : 'bg-gray-50 border-gray-200 text-gray-700'
                  }`}
                >
                  <span className="block font-extrabold">Imperial Standard</span>
                  <span className="text-[11px] text-gray-500">Fahrenheit (°F), Gallons (gal), Acres</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-1">
                Telemetry Polling & WebSocket Interval: <strong className="text-emerald-700">{updateInterval} seconds</strong>
              </label>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={updateInterval}
                onChange={(e) => setUpdateInterval(e.target.value)}
                className="w-full accent-emerald-600"
              />
              <div className="flex justify-between text-[11px] text-gray-400 mt-1">
                <span>1s (Ultra Live)</span>
                <span>3s (Standard)</span>
                <span>10s (Eco Mesh)</span>
              </div>
            </div>
          </div>
        </div>

        {/* AI & Automation Preferences */}
        <div className="bg-white rounded-3xl p-6 border border-gray-200/80 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">AI & Automation Engine</h3>
              <p className="text-xs text-gray-500">Tune sensitivity and automated actuator permissions</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-gray-700 font-bold mb-1">
                AI Diagnostic Confidence Threshold: <strong className="text-purple-700">{aiConfidence}%</strong>
              </label>
              <input
                type="range"
                min="70"
                max="95"
                step="1"
                value={aiConfidence}
                onChange={(e) => setAiConfidence(e.target.value)}
                className="w-full accent-purple-600"
              />
              <p className="text-[11px] text-gray-500 mt-1">
                Only suggest interventions when pathology inference confidence exceeds {aiConfidence}%.
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <label className="flex items-center justify-between p-3 rounded-2xl bg-gray-50 border border-gray-100 cursor-pointer">
                <div>
                  <span className="font-bold text-gray-800 block">Autonomous Drip Irrigation Actuation</span>
                  <span className="text-[11px] text-gray-500">Allow AI to start pumps when moisture is below threshold</span>
                </div>
                <input
                  type="checkbox"
                  checked={irrigationAuto}
                  onChange={(e) => setIrrigationAuto(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-2xl bg-gray-50 border border-gray-100 cursor-pointer">
                <div>
                  <span className="font-bold text-gray-800 block">Real-time Push & Audio Alerts</span>
                  <span className="text-[11px] text-gray-500">Broadcast critical moisture and thermal stress incidents</span>
                </div>
                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={(e) => setNotifications(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Demo Simulation Controls (Full Width) */}
        <div className="lg:col-span-2 bg-gradient-to-r from-emerald-950/10 via-emerald-900/5 to-transparent rounded-3xl p-6 border border-emerald-900/15 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            <div>
              <h3 className="text-sm font-bold text-gray-900">Demo Telemetry Simulator & Stress Testing</h3>
              <p className="text-xs text-gray-500">Inject agronomic anomalies to test live dashboard reaction</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              onClick={() => onTriggerSimulationEvent('drought')}
              className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-amber-400 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-xs font-extrabold text-amber-700 block">Inject Drought Stress</span>
              <span className="text-[11px] text-gray-500 block mt-0.5">
                Drop Zone C moisture to 29% to trigger instant critical alert.
              </span>
            </button>

            <button
              onClick={() => onTriggerSimulationEvent('rain')}
              className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-sky-400 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-xs font-extrabold text-sky-700 block">Simulate Heavy Rainfall</span>
              <span className="text-[11px] text-gray-500 block mt-0.5">
                Increase precipitation and replenish root moisture across fields.
              </span>
            </button>

            <button
              onClick={() => onTriggerSimulationEvent('reset')}
              className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-emerald-400 text-left transition shadow-sm cursor-pointer"
            >
              <span className="text-xs font-extrabold text-emerald-800 block">Reset Nominal States</span>
              <span className="text-[11px] text-gray-500 block mt-0.5">
                Restore all physical sensors and zones to optimal baseline.
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
