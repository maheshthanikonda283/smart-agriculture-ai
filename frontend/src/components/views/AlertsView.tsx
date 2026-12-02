import React, { useState } from 'react';
import {
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  Check,
  BellOff,
  Eye,
  X,
  ShieldAlert,
  Flame,
  Droplet
} from 'lucide-react';
import { Alert, Field, Sensor } from '../../types';

interface AlertsViewProps {
  alerts: Alert[];
  fields: Field[];
  sensors: Sensor[];
  onUpdateAlert: (alertId: number, action: 'acknowledge' | 'resolve' | 'snooze', snoozeMinutes?: number) => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  fields,
  sensors,
  onUpdateAlert,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  const filteredAlerts = alerts.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.alert_type.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
    const matchesSeverity = severityFilter === 'All' || a.severity === severityFilter;
    return matchesSearch && matchesStatus && matchesSeverity;
  });

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'Warning':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Info':
        return 'bg-sky-100 text-sky-800 border-sky-300';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const activeCount = alerts.filter((a) => a.status === 'Active').length;
  const criticalCount = alerts.filter((a) => a.severity === 'Critical' && a.status === 'Active').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Real-Time Alert & Incident Command Center
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
              {activeCount} Active
            </span>
            {criticalCount > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600 text-white animate-pulse">
                {criticalCount} Critical
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500">
            Automated sensor threshold crossing, plant water stress, and network hardware heartbeat anomalies.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search alerts by title or sector..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Status Tabs */}
          <div className="flex items-center bg-gray-100 p-1 rounded-xl">
            {['All', 'Active', 'Acknowledged', 'Resolved'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  statusFilter === st ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Severity Dropdown */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-gray-700"
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="Warning">Warning</option>
            <option value="Info">Info</option>
          </select>
        </div>
      </div>

      {/* Alert Feed List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-400 text-xs border border-gray-200">
            No alerts match the selected status or filter criteria.
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const field = fields.find((f) => f.id === alert.field_id);
            const sensor = sensors.find((s) => s.id === alert.sensor_id);
            const isResolved = alert.status === 'Resolved';

            return (
              <div
                key={alert.id}
                className={`bg-white rounded-2xl p-4 border transition-all duration-200 shadow-sm hover:shadow-md ${
                  isResolved
                    ? 'opacity-60 border-gray-200 bg-gray-50/50'
                    : alert.severity === 'Critical'
                    ? 'border-rose-300 ring-1 ring-rose-100'
                    : 'border-gray-200/80 hover:border-amber-300'
                }`}
              >
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  {/* Left: Icon & Description */}
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        alert.severity === 'Critical'
                          ? 'bg-rose-100 text-rose-700'
                          : alert.severity === 'Warning'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {alert.alert_type.includes('Moisture') ? (
                        <Droplet className="w-5 h-5" />
                      ) : alert.alert_type.includes('Temp') ? (
                        <Flame className="w-5 h-5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${getSeverityBadge(alert.severity)}`}>
                          {alert.severity}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                          {alert.alert_type}
                        </span>
                        {field && (
                          <span className="text-[11px] text-gray-500">
                            Sector: <strong className="text-gray-800">{field.name}</strong>
                          </span>
                        )}
                        {sensor && (
                          <span className="text-[10px] text-gray-400">
                            Node: {sensor.sensor_code}
                          </span>
                        )}
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <h3 className="text-xs font-bold text-gray-900">{alert.title}</h3>
                      <p className="text-[11px] text-gray-600 leading-relaxed max-w-2xl">
                        {alert.description}
                      </p>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0 w-full md:w-auto justify-end">
                    <button
                      onClick={() => setSelectedAlert(alert)}
                      className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs transition cursor-pointer"
                      title="Inspect Alert Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    {alert.status === 'Active' && (
                      <button
                        onClick={() => onUpdateAlert(alert.id, 'acknowledge')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> Acknowledge
                      </button>
                    )}

                    {alert.status !== 'Resolved' && (
                      <>
                        <button
                          onClick={() => onUpdateAlert(alert.id, 'resolve')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition flex items-center gap-1 shadow-sm cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Mark Resolved
                        </button>
                        <button
                          onClick={() => onUpdateAlert(alert.id, 'snooze', 30)}
                          className="px-2.5 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-semibold transition cursor-pointer"
                          title="Snooze for 30 minutes"
                        >
                          <BellOff className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                    {alert.status === 'Resolved' && (
                      <span className="text-[11px] font-bold text-gray-400 bg-gray-100 px-3 py-1.5 rounded-xl">
                        Resolved
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${getSeverityBadge(selectedAlert.severity)}`}>
                  {selectedAlert.severity} Severity Incident
                </span>
                <h3 className="text-base font-black text-gray-900 mt-1">{selectedAlert.title}</h3>
                <p className="text-xs text-gray-400">Incident ID: INC-AGRO-{selectedAlert.id}</p>
              </div>
              <button
                onClick={() => setSelectedAlert(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-xs text-gray-700 space-y-2">
              <p><strong>Description:</strong> {selectedAlert.description}</p>
              <p><strong>Recorded Time:</strong> {new Date(selectedAlert.timestamp).toLocaleString()}</p>
              <p><strong>Current Operational Status:</strong> {selectedAlert.status}</p>
              {selectedAlert.acknowledged_at && (
                <p><strong>Acknowledged At:</strong> {new Date(selectedAlert.acknowledged_at).toLocaleTimeString()}</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedAlert(null)}
                className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold text-xs hover:bg-gray-200 transition cursor-pointer"
              >
                Close
              </button>
              {selectedAlert.status !== 'Resolved' && (
                <button
                  onClick={() => {
                    onUpdateAlert(selectedAlert.id, 'resolve');
                    setSelectedAlert(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold text-xs hover:bg-emerald-800 transition cursor-pointer"
                >
                  Resolve Incident
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
