import React, { useState } from 'react';
import {
  Sprout,
  HeartPulse,
  Sun,
  AlertTriangle,
  Upload,
  CheckCircle2,
  TrendingUp,
  FileText,
  ShieldAlert,
  Sparkles,
  RefreshCw,
  Search,
  Image as ImageIcon
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { Field, DiseaseDiagnosis } from '../../types';
import { api } from '../../services/api';

interface CropHealthViewProps {
  fields: Field[];
  onNavigateToTab?: (tab: string) => void;
}

export const CropHealthView: React.FC<CropHealthViewProps> = ({ fields, onNavigateToTab }) => {
  const [selectedCropField, setSelectedCropField] = useState<Field>(fields[0] || {} as Field);
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<DiseaseDiagnosis | null>(null);
  const [sampleCrop, setSampleCrop] = useState<'Mango' | 'Peanut' | 'Tomato' | 'Bell Pepper' | 'Wheat' | 'Corn' | 'Strawberry' | 'Soybean' | 'Wine Grape'>('Mango');

  // Chart data for health trends
  const healthTrendData = [
    { day: 'Mon', NorthField: 91, Greenhouse: 95, TomatoField: 84, WheatField: 89 },
    { day: 'Tue', NorthField: 92, Greenhouse: 96, TomatoField: 82, WheatField: 90 },
    { day: 'Wed', NorthField: 92, Greenhouse: 96, TomatoField: 80, WheatField: 90 },
    { day: 'Thu', NorthField: 93, Greenhouse: 97, TomatoField: 79, WheatField: 91 },
    { day: 'Fri', NorthField: 94, Greenhouse: 96, TomatoField: 78, WheatField: 91 },
    { day: 'Sat', NorthField: 94, Greenhouse: 97, TomatoField: 78.5, WheatField: 91 },
    { day: 'Sun', NorthField: 94, Greenhouse: 96.5, TomatoField: 78.5, WheatField: 91 },
  ];

  // NDVI Distribution across fields
  const ndviDistribution = fields.map((f) => ({
    name: f.zone_code,
    ndvi: f.ndvi,
    health: f.health_score,
  }));

  const handleRunDiagnosis = async () => {
    setDiagnosing(true);
    try {
      const res = await api.diagnoseDisease(sampleCrop);
      setDiagnosisResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setDiagnosing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Healthy':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Moderate Stress':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Needs Attention':
        return 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse';
      case 'Critical':
        return 'bg-red-200 text-red-900 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 tracking-tight flex items-center gap-2">
            AI Crop Health & Pathology Intelligence
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              Multispectral NDVI Engine
            </span>
          </h2>
          <p className="text-xs text-gray-500">
            Automated photosynthetic vigor detection, stress index calculation, and visual leaf pathology diagnostics.
          </p>
        </div>
      </div>

      {/* KPI Cards: Health, Stress, Disease Risk, Harvest */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Farm Composite Health</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <HeartPulse className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-gray-900">92.4%</span>
            <span className="text-xs font-bold text-emerald-600">+1.8% wk/wk</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">7 of 8 fields currently above optimal health threshold</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Average NDVI Index</span>
            <div className="p-2 rounded-xl bg-lime-50 text-lime-600">
              <Sun className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-gray-900">0.78</span>
            <span className="text-xs font-bold text-lime-600">High Density</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Dense canopy with high chlorophyll absorption</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Plant Stress Index</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-600">12%</span>
            <span className="text-xs font-bold text-amber-600">Zone C Isolated</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Moisture deficit in Roma Tomatoes causing low stress</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Aggregate Harvest Forecast</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Sprout className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-gray-900">109.1</span>
            <span className="text-xs font-semibold text-gray-500">Metric Tons</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Projected across 8 cultivated sectors through Q1</p>
        </div>
      </div>

      {/* Charts Grid: Health Trends & NDVI Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">7-Day Field Health Trajectory</h3>
              <p className="text-[11px] text-gray-500">Calculated from calibrated multispectral reflectance</p>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              Real-time model
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={healthTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[70, 100]} stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Line type="monotone" dataKey="NorthField" stroke="#10b981" strokeWidth={2.5} name="North Field" dot={false} />
                <Line type="monotone" dataKey="Greenhouse" stroke="#84cc16" strokeWidth={2.5} name="Greenhouse Alpha" dot={false} />
                <Line type="monotone" dataKey="TomatoField" stroke="#ef4444" strokeWidth={2.5} name="Tomato Field B2" dot={false} />
                <Line type="monotone" dataKey="WheatField" stroke="#0ea5e9" strokeWidth={2.5} name="Golden Wheat" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* NDVI Distribution Bar Chart */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Normalized Difference Vegetation Index (NDVI)</h3>
              <p className="text-[11px] text-gray-500">Distribution across active zones (0.00 to 1.00 index)</p>
            </div>
            <span className="text-xs font-semibold text-lime-700 bg-lime-50 px-2 py-0.5 rounded-full">
              Optimum: &gt; 0.75
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ndviDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[0, 1.0]} stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="ndvi" fill="#10b981" radius={[6, 6, 0, 0]} name="NDVI Value" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Crop Comparison Table */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Cultivar Health & Phenology Matrix</h3>
            <p className="text-[11px] text-gray-500">Detailed growth stage, planting date, and forecast for all sectors</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-y border-gray-100">
              <tr>
                <th className="py-2.5 px-3">Field & Zone</th>
                <th className="py-2.5 px-3">Crop Cultivar</th>
                <th className="py-2.5 px-3">Growth Stage</th>
                <th className="py-2.5 px-3">Planting Date</th>
                <th className="py-2.5 px-3">Est. Harvest</th>
                <th className="py-2.5 px-3">Health Score</th>
                <th className="py-2.5 px-3">NDVI</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {fields.map((f) => (
                <tr
                  key={f.id}
                  onClick={() => setSelectedCropField(f)}
                  className={`hover:bg-emerald-50/40 transition cursor-pointer ${
                    selectedCropField?.id === f.id ? 'bg-emerald-50/60 font-semibold' : ''
                  }`}
                >
                  <td className="py-3 px-3 font-bold text-gray-900">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-200 text-gray-800 mr-1.5">
                      {f.zone_code}
                    </span>
                    {f.name}
                  </td>
                  <td className="py-3 px-3 text-gray-700">{f.crop_name}</td>
                  <td className="py-3 px-3 text-gray-600">{f.crop_stage}</td>
                  <td className="py-3 px-3 text-gray-500">{f.planting_date}</td>
                  <td className="py-3 px-3 text-emerald-700 font-medium">{f.harvest_date}</td>
                  <td className="py-3 px-3 font-black text-gray-900">{f.health_score}%</td>
                  <td className="py-3 px-3 text-lime-700 font-semibold">{f.ndvi}</td>
                  <td className="py-3 px-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(f.status)}`}>
                      {f.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Plant Disease Detection Scanner Section */}
      <div className="bg-white rounded-3xl p-6 border border-emerald-900/10 shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-gray-100">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold mb-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              AI Agro Vision Diagnostics
            </div>
            <h3 className="text-base font-extrabold text-gray-900">
              Foliar Plant Pathology & Disease Detection Scanner
            </h3>
            <p className="text-xs text-gray-500">
              Deep convolutional neural network trained on over 50,000 agricultural phytopathology images.
            </p>
          </div>

          <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
            DEMO / VISION MODEL POWERED
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          {/* Sample Selector & Upload area */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-2">
                1. Select Diseased Leaf Sample or Upload Image:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Mango', 'Peanut', 'Tomato', 'Bell Pepper', 'Wheat', 'Corn', 'Strawberry', 'Soybean', 'Wine Grape'] as const).map((crop) => (
                  <button
                    key={crop}
                    onClick={() => {
                      setSampleCrop(crop);
                      setDiagnosisResult(null);
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      sampleCrop === crop
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {crop} Leaf
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Leaf Preview Card */}
            <div className="p-4 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 text-center flex flex-col items-center justify-center min-h-[170px] relative overflow-hidden group">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2">
                <ImageIcon className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-gray-800">
                Loaded Sample: {sampleCrop} Leaf Specimen
              </p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Targeted sector: Zone C (Field B2)
              </p>
              <label className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer shadow-sm">
                <Upload className="w-3.5 h-3.5 text-emerald-600" />
                Upload Custom Leaf Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      alert(`Image "${e.target.files[0].name}" loaded into Agro Vision engine!`);
                      handleRunDiagnosis();
                    }
                  }}
                />
              </label>
            </div>

            <button
              onClick={handleRunDiagnosis}
              disabled={diagnosing}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-800 hover:to-emerald-700 text-white font-extrabold text-xs shadow-lg shadow-emerald-950/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {diagnosing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Running Neural Feature Extraction...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-lime-300" />
                  Run AI Disease Analysis on {sampleCrop}
                </>
              )}
            </button>
          </div>

          {/* Diagnosis Results Card */}
          <div className="lg:col-span-7 bg-emerald-950/5 rounded-2xl p-5 border border-emerald-900/10 min-h-[260px] flex flex-col justify-center">
            {diagnosisResult ? (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                      Detected: {diagnosisResult.severity} Severity
                    </span>
                    <h4 className="text-base font-black text-gray-900 mt-1">
                      {diagnosisResult.disease_name}
                    </h4>
                    <p className="text-xs text-gray-500">
                      Pathogen identified on <span className="font-semibold text-gray-800">{diagnosisResult.crop}</span> canopy
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-emerald-700">
                      {diagnosisResult.confidence_score}%
                    </span>
                    <span className="text-[10px] text-gray-400 block font-semibold">AI Confidence</span>
                  </div>
                </div>

                {/* Symptoms list */}
                <div className="p-3 rounded-xl bg-white border border-gray-200/80">
                  <h5 className="text-xs font-bold text-gray-800 mb-1.5">Detected Morphological Symptoms:</h5>
                  <ul className="space-y-1">
                    {diagnosisResult.symptoms_detected.map((sym, idx) => (
                      <li key={idx} className="text-[11px] text-gray-600 flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span>{sym}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Root cause */}
                <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200">
                  <span className="text-[10px] font-bold text-amber-900 uppercase">Etiology & Root Cause:</span>
                  <p className="text-[11px] text-amber-900 mt-0.5 leading-relaxed">{diagnosisResult.root_cause}</p>
                </div>

                {/* Disease-Specific Pesticides & Fertilizers */}
                {(diagnosisResult.recommended_pesticides?.length || diagnosisResult.recommended_fertilizers?.length) ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {diagnosisResult.recommended_pesticides && diagnosisResult.recommended_pesticides.length > 0 && (
                      <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-200/80 space-y-2">
                        <h5 className="text-xs font-bold text-rose-900">Recommended Pesticides</h5>
                        <div className="space-y-1.5">
                          {diagnosisResult.recommended_pesticides.map((p, idx) => (
                            <div key={idx} className="p-2 rounded-lg bg-white border border-rose-100 text-[11px]">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-bold text-gray-900">{p.name}</span>
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">{p.type}</span>
                              </div>
                              <p className="text-gray-600 mt-0.5">Dosage: <strong>{p.dosage}</strong> • {p.schedule}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {diagnosisResult.recommended_fertilizers && diagnosisResult.recommended_fertilizers.length > 0 && (
                      <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-2">
                        <h5 className="text-xs font-bold text-emerald-900">Recommended Fertilizers</h5>
                        <div className="space-y-1.5">
                          {diagnosisResult.recommended_fertilizers.map((f, idx) => (
                            <div key={idx} className="p-2 rounded-lg bg-white border border-emerald-100 text-[11px]">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-bold text-gray-900">{f.name}</span>
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">{f.npk_ratio}</span>
                              </div>
                              <p className="text-gray-600 mt-0.5">Dosage: <strong>{f.dosage}</strong> — {f.purpose}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Treatment steps */}
                <div className="p-3 rounded-xl bg-white border border-gray-200/80">
                  <h5 className="text-xs font-bold text-gray-800 mb-1.5">Prescribed Agronomic Treatment Protocol:</h5>
                  <ol className="space-y-1 list-decimal list-inside text-[11px] text-gray-700">
                    {diagnosisResult.treatment_steps.map((step, idx) => (
                      <li key={idx} className="leading-relaxed">{step}</li>
                    ))}
                  </ol>
                  {onNavigateToTab && (
                    <button
                      onClick={() => onNavigateToTab('pesticide-locator')}
                      className="mt-3 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold transition cursor-pointer"
                    >
                      Find Nearby Pesticide Stores (KBHP Colony, Hyderabad) →
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-gray-400 text-xs flex flex-col items-center">
                <FileText className="w-10 h-10 text-emerald-600/40 mb-2" />
                Select a crop leaf specimen on the left and click "Run AI Disease Analysis" to inspect pathology results.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
