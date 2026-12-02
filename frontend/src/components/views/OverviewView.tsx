import React from 'react';
import {
  Trees,
  Grid,
  HeartPulse,
  Droplet,
  Thermometer,
  Waves,
  Zap,
  Cpu,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  Sparkles,
  Play,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Info
} from 'lucide-react';
import { DashboardOverviewData, Alert, AIInsight, IrrigationZone } from '../../types';

interface OverviewViewProps {
  data: DashboardOverviewData;
  onNavigateToTab: (tab: string) => void;
  onStartIrrigation: (zoneId: number) => void;
  onAcknowledgeAlert: (alertId: number) => void;
  onApplyInsight: (insightId: number) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  data,
  onNavigateToTab,
  onStartIrrigation,
  onAcknowledgeAlert,
  onApplyInsight,
}) => {
  // Sparkline renderer
  const renderSparkline = (points: number[], color: string) => {
    if (!points || points.length < 2) return null;
    const min = Math.min(...points);
    const max = Math.max(...points);
    const range = max - min === 0 ? 1 : max - min;
    const width = 100;
    const height = 28;

    const coords = points.map((val, idx) => {
      const x = (idx / (points.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x},${y}`;
    });

    const pathD = `M ${coords.join(' L ')}`;

    return (
      <svg className="w-24 h-7 overflow-visible">
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  const kpis = [
    {
      id: 'area',
      title: 'Total Farm Area',
      value: `${data.total_area_acres || 24.8}`,
      unit: 'acres',
      trend: '+0.0%',
      isPositive: true,
      icon: Trees,
      color: 'emerald',
      sparkline: [24.8, 24.8, 24.8, 24.8, 24.8],
      tooltip: 'Total surveyed arable land under smart management',
    },
    {
      id: 'fields',
      title: 'Active Fields',
      value: `${data.active_fields_count || 8}`,
      unit: 'sectors',
      trend: '100% active',
      isPositive: true,
      icon: Grid,
      color: 'emerald',
      sparkline: [8, 8, 8, 8, 8],
      tooltip: '8 operational sectors planted with seasonal cultivars',
    },
    {
      id: 'health',
      title: 'Crop Health Score',
      value: `${data.avg_crop_health || 92}`,
      unit: '%',
      trend: '+2.4%',
      isPositive: true,
      icon: HeartPulse,
      color: 'emerald',
      sparkline: data.sparklines?.crop_health || [88, 89, 90, 91, 92, 92],
      tooltip: 'Composite vegetative health derived from multispectral NDVI',
    },
    {
      id: 'moisture',
      title: 'Soil Moisture',
      value: `${data.avg_soil_moisture || 43}`,
      unit: '%',
      trend: '-0.8%',
      isPositive: false,
      icon: Droplet,
      color: 'sky',
      sparkline: data.sparklines?.soil_moisture || [46, 45, 44, 43, 43],
      tooltip: 'Volumetric water content averaged across all 8 zones (optimal 35-55%)',
    },
    {
      id: 'temp',
      title: 'Ambient Temperature',
      value: `${data.ambient_temp || 28.0}`,
      unit: '°C',
      trend: '+1.1°C',
      isPositive: false,
      icon: Thermometer,
      color: 'amber',
      sparkline: data.sparklines?.temperature || [25, 26, 27, 28, 28],
      tooltip: 'Canopy level microclimate sensor reading',
    },
    {
      id: 'water',
      title: 'Water Usage Today',
      value: `${Math.round(data.water_usage_today_l || 1240).toLocaleString()}`,
      unit: 'L',
      trend: '-14% vs avg',
      isPositive: true,
      icon: Waves,
      color: 'blue',
      sparkline: data.sparklines?.water_usage || [980, 1050, 1140, 1200, 1240],
      tooltip: 'Real-time cumulative flow meter across precision drip lines',
    },
    {
      id: 'irrigation',
      title: 'Irrigation Status',
      value: data.active_irrigation_count > 0 ? 'Active' : 'Idle',
      unit: `${data.active_irrigation_count}/${data.total_irrigation_zones || 4} pumps`,
      trend: data.active_irrigation_count > 0 ? 'Flowing 24 L/m' : 'Standby',
      isPositive: true,
      icon: Zap,
      color: data.active_irrigation_count > 0 ? 'emerald' : 'slate',
      sparkline: [1, 1, 0, 1, data.active_irrigation_count],
      tooltip: 'Automated solenoid valve and variable speed pump state',
    },
    {
      id: 'sensors',
      title: 'Sensors Online',
      value: `${data.sensors_online_count || 18}/${data.total_sensors_count || 20}`,
      unit: 'nodes',
      trend: '90% mesh health',
      isPositive: false,
      icon: Cpu,
      color: 'indigo',
      sparkline: [18, 18, 18, 18, 18],
      tooltip: 'LoRaWAN wireless telemetry nodes actively broadcasting',
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner / AI Alert Ticker */}
      <div className="bg-gradient-to-r from-[#0e2a1b] via-[#143e28] to-[#1c5437] rounded-3xl p-6 text-white shadow-xl shadow-emerald-950/20 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-lime-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            AI Precision Farming Engine Active
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white mb-1">
            Verdant Crest Farm is operating at 94.6% optimal efficiency
          </h2>
          <p className="text-emerald-200/80 text-xs leading-relaxed">
            Zone C (Tomato Field B2) requires moisture replenishment. Rain expected tomorrow (75% probability), enabling an estimated 320L water conservation across Zone D.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigateToTab('monitoring')}
            className="px-4 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-emerald-950 font-bold text-xs shadow-lg transition flex items-center gap-2 cursor-pointer"
          >
            Launch Farm Map <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigateToTab('irrigation')}
            className="px-4 py-2.5 rounded-xl bg-emerald-800/80 hover:bg-emerald-700/80 text-white font-semibold text-xs border border-emerald-600/50 transition flex items-center gap-2 cursor-pointer"
          >
            Irrigation Console
          </button>
        </div>

        {/* Subtle decorative glow */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* 8 Live KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.id}
              className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm hover:shadow-md transition group relative overflow-hidden"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-1">
                    <span>{kpi.title}</span>
                    <div title={kpi.tooltip} className="cursor-help">
                      <Info className="w-3 h-3 text-gray-400 hover:text-emerald-600" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-black text-gray-900 tracking-tight transition-all">
                      {kpi.value}
                    </span>
                    <span className="text-xs font-semibold text-gray-500">{kpi.unit}</span>
                  </div>
                </div>

                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              {/* Sparkline & Trend */}
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {kpi.isPositive ? (
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  <span
                    className={`text-[11px] font-bold ${
                      kpi.isPositive ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {kpi.trend}
                  </span>
                </div>
                <div>{renderSparkline(kpi.sparkline, '#10b981')}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Grid: Live Irrigation State & AI Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Irrigation Status Box */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
                  <Droplet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Live Irrigation Feeds</h3>
                  <p className="text-[11px] text-gray-500">Real-time solenoid & pump telemetry</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 animate-pulse">
                FLOW ACTIVE
              </span>
            </div>

            <div className="space-y-3">
              {(data.zones || []).map((zone) => (
                <div
                  key={zone.id}
                  className="p-3 rounded-xl bg-gray-50/70 border border-gray-100 flex items-center justify-between hover:bg-gray-50 transition"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-gray-900 truncate">{zone.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-200 text-gray-700 font-semibold">
                        {zone.code}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-500">
                      <span>Water: {Math.round(zone.water_usage_l)} L</span>
                      <span>•</span>
                      <span>Target: {zone.moisture_threshold}%</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {zone.pump_active ? (
                      <span className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                        <Waves className="w-3.5 h-3.5 animate-bounce" /> Running
                      </span>
                    ) : (
                      <button
                        onClick={() => onStartIrrigation(zone.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition flex items-center gap-1 shadow-sm cursor-pointer"
                      >
                        <Play className="w-3 h-3" /> Quick Start
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab('irrigation')}
            className="mt-4 w-full py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            Manage Irrigation Schedules & Pumps <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Priority AI Insights */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">AI Agronomic Recommendations</h3>
                  <p className="text-[11px] text-gray-500">Generated from real-time multi-sensor telemetry</p>
                </div>
              </div>
              <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full">
                {data.active_insights?.length || 0} Ready
              </span>
            </div>

            <div className="space-y-3">
              {(data.active_insights || []).slice(0, 3).map((insight) => (
                <div
                  key={insight.id}
                  className="p-3 rounded-xl border border-purple-100/80 bg-purple-50/20 hover:bg-purple-50/40 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded ${
                        insight.priority === 'Critical'
                          ? 'bg-rose-100 text-rose-800'
                          : insight.priority === 'High'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {insight.priority} Priority
                    </span>
                    <span className="text-[10px] text-gray-400">{insight.category}</span>
                  </div>
                  <h4 className="text-xs font-bold text-gray-900 mt-1">{insight.title}</h4>
                  <p className="text-[11px] text-gray-600 line-clamp-2 mt-0.5">{insight.explanation}</p>
                  <div className="mt-2.5 flex items-center justify-end">
                    <button
                      onClick={() => onApplyInsight(insight.id)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold transition cursor-pointer"
                    >
                      {insight.action_label}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab('ai-insights')}
            className="mt-4 w-full py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            Open Agronomic AI Intelligence Hub <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Live Alerts & Incidents Feed */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Incident Feed</h3>
                  <p className="text-[11px] text-gray-500">Live threshold crossing & sensor heartbeats</p>
                </div>
              </div>
              <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>

            <div className="space-y-3">
              {(data.recent_alerts || []).length === 0 ? (
                <div className="py-12 text-center text-xs text-gray-400 flex flex-col items-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2 opacity-80" />
                  No open anomalies detected across the farm.
                </div>
              ) : (
                data.recent_alerts?.slice(0, 3).map((alert) => (
                  <div
                    key={alert.id}
                    className="p-3 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-gray-50 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          alert.severity === 'Critical'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-gray-900 mt-1">{alert.title}</p>
                    <p className="text-[11px] text-gray-500 line-clamp-2 mt-0.5">{alert.description}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] font-medium text-gray-400">Status: {alert.status}</span>
                      {alert.status === 'Active' && (
                        <button
                          onClick={() => onAcknowledgeAlert(alert.id)}
                          className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 hover:bg-emerald-200 font-semibold cursor-pointer"
                        >
                          Acknowledge
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab('alerts')}
            className="mt-4 w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            Review All Incident Logs <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Field Health Overview Strip */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Active Sector Health Matrix</h3>
            <p className="text-[11px] text-gray-500">Live multi-spectral NDVI & moisture across all 8 planted fields</p>
          </div>
          <button
            onClick={() => onNavigateToTab('monitoring')}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
          >
            Interactive Map Layout <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {(data.fields || []).map((field) => (
            <div
              key={field.id}
              onClick={() => onNavigateToTab('monitoring')}
              className="p-3 rounded-xl border border-gray-200 bg-gray-50/50 hover:border-emerald-500 hover:bg-emerald-50/30 transition cursor-pointer text-center group"
            >
              <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
                {field.zone_code}
              </span>
              <p className="text-xs font-bold text-gray-900 mt-2 truncate group-hover:text-emerald-700">
                {field.crop_name}
              </p>
              <div className="mt-2 flex items-center justify-center gap-1">
                <span className="text-base font-black text-gray-800">{field.health_score}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1.5 overflow-hidden">
                <div
                  className={`h-1.5 rounded-full ${
                    field.health_score >= 90
                      ? 'bg-emerald-500'
                      : field.health_score >= 80
                      ? 'bg-lime-500'
                      : 'bg-amber-500'
                  }`}
                  style={{ width: `${field.health_score}%` }}
                />
              </div>
              <span className="text-[10px] text-gray-500 mt-1 block">Mois: {field.soil_moisture}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
