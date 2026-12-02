import React, { useState } from 'react';
import {
  BarChart3,
  Download,
  Calendar,
  Filter,
  TrendingUp,
  Droplets,
  Thermometer,
  HeartPulse,
  Waves,
  FileSpreadsheet,
  FileText,
  Printer
} from 'lucide-react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { Field } from '../../types';

interface AnalyticsReportsViewProps {
  fields: Field[];
}

export const AnalyticsReportsView: React.FC<AnalyticsReportsViewProps> = ({ fields }) => {
  const [timeRange, setTimeRange] = useState<'today' | '7d' | '30d'>('7d');
  const [selectedFieldId, setSelectedFieldId] = useState<string>('all');

  // Multi-day trend data
  const trendData7D = [
    { day: 'Nov 24', moisture: 45.2, temp: 23.4, health: 90.5, water: 980, ndvi: 0.74 },
    { day: 'Nov 25', moisture: 44.0, temp: 24.8, health: 91.0, water: 1100, ndvi: 0.75 },
    { day: 'Nov 26', moisture: 43.1, temp: 26.2, health: 91.8, water: 1250, ndvi: 0.76 },
    { day: 'Nov 27', moisture: 42.5, temp: 27.5, health: 92.0, water: 1290, ndvi: 0.77 },
    { day: 'Nov 28', moisture: 44.2, temp: 28.1, health: 92.4, water: 1180, ndvi: 0.78 },
    { day: 'Nov 29', moisture: 43.8, temp: 27.9, health: 92.2, water: 1210, ndvi: 0.78 },
    { day: 'Nov 30', moisture: 43.0, temp: 28.0, health: 92.4, water: 1240, ndvi: 0.78 },
  ];

  const trendData30D = Array.from({ length: 15 }, (_, i) => ({
    day: `Nov ${i * 2 + 1}`,
    moisture: +(41 + Math.sin(i * 0.8) * 4).toFixed(1),
    temp: +(23 + Math.cos(i * 0.6) * 4).toFixed(1),
    health: +(88 + i * 0.35).toFixed(1),
    water: Math.round(950 + (i % 4) * 80),
    ndvi: +(0.72 + i * 0.005).toFixed(2),
  }));

  const trendDataToday = [
    { day: '00:00', moisture: 45.5, temp: 18.2, health: 92.0, water: 50, ndvi: 0.78 },
    { day: '04:00', moisture: 45.0, temp: 16.8, health: 92.0, water: 80, ndvi: 0.78 },
    { day: '08:00', moisture: 44.2, temp: 21.4, health: 92.2, water: 420, ndvi: 0.78 },
    { day: '12:00', moisture: 43.6, temp: 27.8, health: 92.4, water: 750, ndvi: 0.78 },
    { day: '16:00', moisture: 42.8, temp: 28.0, health: 92.4, water: 1100, ndvi: 0.78 },
    { day: '20:00', moisture: 43.0, temp: 22.5, health: 92.4, water: 1240, ndvi: 0.78 },
  ];

  const currentDataset = timeRange === 'today' ? trendDataToday : (timeRange === '7d' ? trendData7D : trendData30D);

  const handleExportCSV = () => {
    let csvContent = 'Date,Soil Moisture (%),Ambient Temp (C),Crop Health Score (%),Water Used (L),NDVI Index\n';
    currentDataset.forEach((row) => {
      csvContent += `${row.day},${row.moisture},${row.temp},${row.health},${row.water},${row.ndvi}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `smart_agriculture_telemetry_${timeRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDFReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Farm Agronomic Analytics & Executive Reports
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              Interactive Data Studio
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Export comprehensive telemetry audits, resource conservation logs, and seasonal yield forecasts.
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" /> Export CSV Data
          </button>
          <button
            onClick={handleDownloadPDFReport}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-emerald-950/20 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Full Report
          </button>
        </div>
      </div>

      {/* Filter Toolbar: Time Range + Sector */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setTimeRange('today')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              timeRange === 'today' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Today (Hourly)
          </button>
          <button
            onClick={() => setTimeRange('7d')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              timeRange === '7d' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Past 7 Days
          </button>
          <button
            onClick={() => setTimeRange('30d')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              timeRange === '30d' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Past 30 Days
          </button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-gray-500">Cultivation Sector:</span>
          <select
            value={selectedFieldId}
            onChange={(e) => setSelectedFieldId(e.target.value)}
            className="px-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
          >
            <option value="all">All Sectors Aggregate</option>
            {fields.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Charts Grid: Soil Moisture & Temperature over time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Soil Moisture vs Temperature Telemetry</h3>
              <p className="text-[11px] text-gray-500">Correlated volumetric water fraction and soil heat accumulation</p>
            </div>
            <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full">
              Dual Sensor Axis
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={currentDataset}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                <YAxis yAxisId="left" stroke="#0ea5e9" fontSize={11} unit="%" domain={[20, 60]} />
                <YAxis yAxisId="right" orientation="right" stroke="#f59e0b" fontSize={11} unit="°C" domain={[10, 35]} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line yAxisId="left" type="monotone" dataKey="moisture" stroke="#0ea5e9" strokeWidth={2.5} name="Soil Moisture (%)" dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="temp" stroke="#f59e0b" strokeWidth={2.5} name="Temperature (°C)" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Water Consumption Chart */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Precision Irrigation Water Consumption</h3>
              <p className="text-[11px] text-gray-500">Liters delivered through automated solenoid manifolds</p>
            </div>
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
              Flow Meter Data
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentDataset}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} unit=" L" />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                <Bar dataKey="water" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Water Delivered (Liters)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Field Performance & Yield Comparison */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Sector Performance & Forecast Yield Distribution</h3>
            <p className="text-[11px] text-gray-500">Estimated harvest output in Metric Tons across active fields</p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={fields.map((f) => ({ name: f.zone_code, yield: f.estimated_yield_tons, health: f.health_score }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} unit=" T" />
              <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }} />
              <Bar dataKey="yield" fill="#10b981" radius={[6, 6, 0, 0]} name="Yield Forecast (Tons)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
