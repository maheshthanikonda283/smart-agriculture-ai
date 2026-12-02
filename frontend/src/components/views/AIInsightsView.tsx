import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Droplets,
  CloudSun,
  Cpu,
  Sprout,
  Filter,
  ArrowRight,
  TrendingUp,
  Clock,
  ShieldAlert
} from 'lucide-react';
import { AIInsight, Field } from '../../types';

interface AIInsightsViewProps {
  insights: AIInsight[];
  fields: Field[];
  onApplyInsight: (id: number) => void;
  onNavigateToTab: (tab: string) => void;
}

export const AIInsightsView: React.FC<AIInsightsViewProps> = ({
  insights,
  fields,
  onApplyInsight,
  onNavigateToTab,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedPriority, setSelectedPriority] = useState<string>('All');

  const filteredInsights = insights.filter((i) => {
    const matchesCat = selectedCategory === 'All' || i.category === selectedCategory;
    const matchesPri = selectedPriority === 'All' || i.priority === selectedPriority;
    return matchesCat && matchesPri;
  });

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'Critical':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'High':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Medium':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'Low':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Irrigation':
        return Droplets;
      case 'Weather':
        return CloudSun;
      case 'Crop Health':
        return Sprout;
      case 'Sensor':
        return Cpu;
      default:
        return Sparkles;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              AI Agronomic Insights & Prescriptive Engine
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
              Rule-Based Deep Inference
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Synthesizes IoT sensor streams, satellite vegetation indices, and synoptic weather data into operational farm directives.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-purple-800 bg-purple-50 px-3 py-1.5 rounded-xl border border-purple-200">
            {insights.filter((i) => !i.is_applied).length} Actionable Directives
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-gray-500 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Category:
          </span>
          {['All', 'Irrigation', 'Weather', 'Crop Health', 'Sensor'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-purple-700 text-white shadow-sm'
                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-500">Priority:</span>
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Insights Cards List */}
      <div className="space-y-4">
        {filteredInsights.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-400 text-xs border border-gray-200">
            No active insights match the selected filters.
          </div>
        ) : (
          filteredInsights.map((insight) => {
            const Icon = getCategoryIcon(insight.category);
            const associatedField = fields.find((f) => f.id === insight.field_id);

            return (
              <div
                key={insight.id}
                className={`bg-white rounded-2xl p-5 border transition-all duration-200 shadow-sm hover:shadow-md ${
                  insight.is_applied
                    ? 'opacity-60 border-gray-200 bg-gray-50/50'
                    : insight.priority === 'Critical'
                    ? 'border-rose-300 ring-1 ring-rose-100'
                    : 'border-gray-200/80 hover:border-purple-300'
                }`}
              >
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  {/* Left content */}
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        insight.priority === 'Critical'
                          ? 'bg-rose-100 text-rose-700'
                          : insight.priority === 'High'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${getPriorityBadge(insight.priority)}`}>
                          {insight.priority} Priority
                        </span>
                        <span className="text-[11px] font-semibold text-gray-500">
                          {insight.category}
                        </span>
                        {associatedField && (
                          <span className="text-[11px] text-gray-400">
                            • Sector: <strong className="text-gray-700">{associatedField.name}</strong>
                          </span>
                        )}
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(insight.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-gray-900">{insight.title}</h3>
                      <p className="text-xs text-gray-600 leading-relaxed max-w-3xl">
                        {insight.explanation}
                      </p>
                    </div>
                  </div>

                  {/* Right Action Button */}
                  <div className="flex items-center gap-2 flex-shrink-0 w-full md:w-auto justify-end">
                    {insight.is_applied ? (
                      <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-gray-100 text-gray-600 text-xs font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Action Completed
                      </span>
                    ) : (
                      <button
                        onClick={() => onApplyInsight(insight.id)}
                        className={`px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition flex items-center gap-2 cursor-pointer ${
                          insight.priority === 'Critical'
                            ? 'bg-rose-600 hover:bg-rose-700 text-white'
                            : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        }`}
                      >
                        {insight.action_label} <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
