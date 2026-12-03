import React from 'react';
import {
  LayoutDashboard,
  Map,
  Sprout,
  Cpu,
  Droplets,
  CloudSun,
  Sparkles,
  AlertTriangle,
  Trees,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Radio,
  UserCheck,
  FlaskConical
} from 'lucide-react';
import { Farm } from '../../types';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  farms: Farm[];
  selectedFarmId: number;
  setSelectedFarmId: (id: number) => void;
  connectionStatus: 'connected' | 'reconnecting' | 'simulated' | 'stale';
  unreadAlertCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  collapsed,
  setCollapsed,
  farms,
  selectedFarmId,
  setSelectedFarmId,
  connectionStatus,
  unreadAlertCount,
}) => {
  const [farmDropdownOpen, setFarmDropdownOpen] = React.useState(false);

  const selectedFarm = farms.find((f) => f.id === selectedFarmId) || farms[0] || {
    id: 1,
    name: 'Verdant Crest Precision Farm',
    location: 'Salinas Valley, CA',
    total_acres: 24.8,
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'monitoring', label: 'Live Farm Monitoring', icon: Map },
    { id: 'crop-health', label: 'Crop Health', icon: Sprout },
    { id: 'pesticide-locator', label: 'Nearby Pesticides', icon: FlaskConical },
    { id: 'sensors', label: 'Soil & Sensors', icon: Cpu },
    { id: 'irrigation', label: 'Smart Irrigation', icon: Droplets },
    { id: 'weather', label: 'Weather Intelligence', icon: CloudSun },
    { id: 'ai-insights', label: 'AI Insights', icon: Sparkles, badge: 'AI' },
    { id: 'alerts', label: 'Alerts & Events', icon: AlertTriangle, count: unreadAlertCount },
    { id: 'farm-mgmt', label: 'Farm Management', icon: Trees },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-40 transition-all duration-300 flex flex-col ${
        collapsed ? 'w-20' : 'w-72'
      } bg-[#0b2416] text-white border-r border-[#164028] shadow-2xl`}
    >
      {/* Brand Header */}
      <div className="h-18 flex items-center justify-between px-4 border-b border-[#18462c]">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-lime-500 flex items-center justify-center shadow-lg shadow-emerald-950/50 flex-shrink-0">
            <Sprout className="w-6 h-6 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="font-bold text-base tracking-wide text-white flex items-center gap-1.5">
                Smart Agriculture <span className="text-lime-400 font-extrabold text-xs px-1.5 py-0.5 rounded bg-lime-950/60 border border-lime-700/50">AI</span>
              </span>
              <span className="text-[11px] text-emerald-300/70 font-medium">Precision Farming OS</span>
            </div>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-emerald-400 hover:text-white hover:bg-[#18462c] transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      {/* Farm Selector */}
      {!collapsed && (
        <div className="p-3 border-b border-[#18462c] relative">
          <label className="text-[10px] uppercase tracking-wider text-emerald-400/80 font-bold mb-1 block px-1">
            Active Farm Facility
          </label>
          <button
            onClick={() => setFarmDropdownOpen(!farmDropdownOpen)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#113521] hover:bg-[#16442b] border border-[#1d5737] text-left transition"
          >
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{selectedFarm.name}</p>
              <p className="text-[10px] text-emerald-300/70 truncate">{selectedFarm.location} • {selectedFarm.total_acres} ac</p>
            </div>
            <ChevronDown className="w-4 h-4 text-emerald-400 flex-shrink-0 ml-1" />
          </button>

          {farmDropdownOpen && (
            <div className="absolute top-full left-3 right-3 mt-1 bg-[#0f301e] border border-emerald-700/60 rounded-xl shadow-2xl py-1 z-50 overflow-hidden">
              {farms.map((farm) => (
                <button
                  key={farm.id}
                  onClick={() => {
                    setSelectedFarmId(farm.id);
                    setFarmDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs transition flex flex-col ${
                    farm.id === selectedFarmId ? 'bg-emerald-600/30 text-white font-semibold' : 'text-emerald-200/80 hover:bg-[#16442b]'
                  }`}
                >
                  <span className="truncate">{farm.name}</span>
                  <span className="text-[10px] text-emerald-400/70">{farm.location}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 group relative ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-md shadow-emerald-900/60'
                  : 'text-emerald-200/80 hover:bg-[#133d26] hover:text-white'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-105 ${
                  isActive ? 'text-white' : 'text-emerald-400 group-hover:text-emerald-200'
                }`}
              />
              {!collapsed && (
                <span className="truncate flex-1 text-left">{item.label}</span>
              )}

              {/* Badges */}
              {!collapsed && item.badge && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-lime-400 text-emerald-950 shadow-sm animate-pulse">
                  {item.badge}
                </span>
              )}
              {!collapsed && item.count !== undefined && item.count > 0 && (
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-600 text-white">
                  {item.count}
                </span>
              )}
              {collapsed && item.count !== undefined && item.count > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Status & User Profile Footer */}
      <div className="p-3 border-t border-[#18462c] bg-[#091f13] space-y-2">
        {/* System Online / Simulated Indicator */}
        <div className={`flex items-center gap-2 px-2 py-1.5 rounded-lg bg-[#0e2c1b] border border-[#164329] ${collapsed ? 'justify-center' : ''}`}>
          <Radio
            className={`w-4 h-4 flex-shrink-0 ${
              connectionStatus === 'connected'
                ? 'text-emerald-400 animate-pulse'
                : connectionStatus === 'simulated'
                ? 'text-amber-400'
                : 'text-rose-400 animate-bounce'
            }`}
          />
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold text-emerald-100 capitalize">
                {connectionStatus === 'connected' ? 'IoT Gateway Live' : connectionStatus === 'simulated' ? 'Demo Telemetry Engine' : 'Reconnecting...'}
              </span>
              <span className="text-[9px] text-emerald-400/70">
                {connectionStatus === 'connected' ? 'WebSocket Active (3s)' : 'Autonomous Simulation'}
              </span>
            </div>
          )}
        </div>

        {/* User Card */}
        <div className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-[#133d26] transition cursor-pointer ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-emerald-700 flex items-center justify-center text-white font-bold text-xs flex-shrink-0 border border-emerald-400/40">
            EV
          </div>
          {!collapsed && (
            <div className="overflow-hidden flex-1">
              <div className="flex items-center gap-1">
                <p className="text-xs font-semibold text-white truncate">Dr. Elena Vance</p>
                <UserCheck className="w-3 h-3 text-emerald-400 flex-shrink-0" />
              </div>
              <p className="text-[10px] text-emerald-300/70 truncate">Lead Agronomist & Director</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
