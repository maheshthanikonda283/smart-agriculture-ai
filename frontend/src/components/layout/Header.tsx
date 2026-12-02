import React, { useState, useEffect } from 'react';
import {
  Search,
  Bell,
  Sun,
  CloudRain,
  Radio,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  ShieldCheck,
  Power,
  MapPin
} from 'lucide-react';
import { Alert } from '../../types';

interface HeaderProps {
  sidebarCollapsed: boolean;
  alerts: Alert[];
  unreadAlertCount: number;
  connectionStatus: 'connected' | 'reconnecting' | 'simulated' | 'stale';
  onAcknowledgeAlert: (id: number) => void;
  onNavigateToTab: (tab: string) => void;
  ambientTemp: number;
  rainProbability: number;
  locationName?: string;
}

export const Header: React.FC<HeaderProps> = ({
  sidebarCollapsed,
  alerts,
  unreadAlertCount,
  connectionStatus,
  onAcknowledgeAlert,
  onNavigateToTab,
  ambientTemp,
  rainProbability,
  locationName = 'KBHP Colony, Hyderabad',
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const activeAlerts = alerts.filter((a) => a.status === 'Active');

  return (
    <header
      className={`fixed top-0 right-0 h-18 z-30 transition-all duration-300 bg-white/95 backdrop-blur-md border-b border-emerald-900/10 px-6 flex items-center justify-between ${
        sidebarCollapsed ? 'left-20' : 'left-72'
      }`}
    >
      {/* Left: Greeting & Date */}
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <h1 className="text-base font-bold text-gray-900 tracking-tight">
            Field Command & Agro Intelligence
          </h1>
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            AI Autonomous Mode
          </span>
        </div>
        <p className="text-xs text-gray-500 font-medium">{currentTime}</p>
      </div>

      {/* Center: Universal Search */}
      <div className="hidden lg:flex items-center flex-1 max-w-md mx-6">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search fields, crop strains, IoT sensors, alerts..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-gray-50/80 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Weather & Live Location Mini-Pill */}
        <div
          onClick={() => onNavigateToTab('weather')}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50/80 hover:bg-emerald-100/70 border border-emerald-200/70 cursor-pointer transition"
          title="Click to view Live Weather & Predictions"
        >
          <MapPin className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
          <span className="text-[11px] font-bold text-emerald-900 max-w-[140px] truncate">{locationName}</span>
          <div className="h-3 w-px bg-emerald-300" />
          <Sun className="w-4 h-4 text-amber-500 flex-shrink-0 animate-spin-slow" />
          <span className="text-xs font-bold text-emerald-950">{ambientTemp}°C</span>
          <div className="h-3 w-px bg-emerald-300" />
          <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-800">
            <CloudRain className="w-3.5 h-3.5 text-sky-500" />
            <span>{rainProbability}%</span>
          </div>
        </div>

        {/* Live / Demo Mode Badge */}
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
            connectionStatus === 'connected'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
              : connectionStatus === 'simulated'
              ? 'bg-amber-50 text-amber-700 border-amber-300'
              : 'bg-rose-50 text-rose-700 border-rose-300'
          }`}
        >
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          <span className="uppercase text-[10px] tracking-wider font-extrabold">
            {connectionStatus === 'connected' ? 'LIVE MQTT' : connectionStatus === 'simulated' ? 'DEMO SIM' : 'SYNCING'}
          </span>
        </div>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="p-2 rounded-xl text-gray-600 hover:text-emerald-700 hover:bg-emerald-50 transition relative"
          >
            <Bell className="w-5 h-5" />
            {unreadAlertCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                {unreadAlertCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-84 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 overflow-hidden animate-in fade-in duration-150">
              <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-gray-900">Farm Alerts & Incidents</h4>
                  <p className="text-[10px] text-gray-500">{activeAlerts.length} active alerts requiring attention</p>
                </div>
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    onNavigateToTab('alerts');
                  }}
                  className="text-[11px] text-emerald-600 hover:text-emerald-800 font-semibold flex items-center gap-0.5"
                >
                  View All <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                {activeAlerts.length === 0 ? (
                  <div className="p-6 text-center text-xs text-gray-400 flex flex-col items-center">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2 opacity-80" />
                    All agro systems within nominal range.
                  </div>
                ) : (
                  activeAlerts.map((alert) => (
                    <div key={alert.id} className="p-3 hover:bg-gray-50 transition flex items-start gap-3">
                      <div
                        className={`p-1.5 rounded-lg flex-shrink-0 mt-0.5 ${
                          alert.severity === 'Critical' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-800 truncate">{alert.title}</p>
                        <p className="text-[11px] text-gray-500 line-clamp-2 mt-0.5">{alert.description}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            onClick={() => onAcknowledgeAlert(alert.id)}
                            className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 hover:bg-emerald-200 font-semibold"
                          >
                            Acknowledge
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 p-1 pl-2 pr-2.5 rounded-xl border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-emerald-700 to-emerald-500 text-white font-bold text-xs flex items-center justify-center">
              EV
            </div>
            <span className="text-xs font-semibold text-gray-800 hidden sm:inline">Dr. Vance</span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs font-bold text-gray-900">Dr. Elena Vance</p>
                <p className="text-[10px] text-gray-500">elena.vance@agro-ai.precision</p>
                <span className="mt-1 inline-block text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                  Admin & Agronomist
                </span>
              </div>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  onNavigateToTab('settings');
                }}
                className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-emerald-50 hover:text-emerald-800 font-medium transition"
              >
                Farm Preferences & Units
              </button>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  onNavigateToTab('farm-mgmt');
                }}
                className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-emerald-50 hover:text-emerald-800 font-medium transition"
              >
                Facility Configuration
              </button>
              <div className="border-t border-gray-100 my-1" />
              <button
                onClick={() => {
                  window.location.reload();
                }}
                className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-semibold flex items-center gap-1.5"
              >
                <Power className="w-3.5 h-3.5" /> Reconnect Telemetry
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
