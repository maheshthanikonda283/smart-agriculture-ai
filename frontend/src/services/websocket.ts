import { DashboardOverviewData } from '../types';

type Listener = (data: Partial<DashboardOverviewData>) => void;
type StatusListener = (status: 'connected' | 'reconnecting' | 'simulated' | 'stale') => void;

class LiveTelemetryService {
  private socket: WebSocket | null = null;
  private listeners: Set<Listener> = new Set();
  private statusListeners: Set<StatusListener> = new Set();
  private reconnectTimeout: any = null;
  private heartbeatInterval: any = null;
  private simInterval: any = null;
  private retryCount = 0;
  private maxRetries = 10;
  private status: 'connected' | 'reconnecting' | 'simulated' | 'stale' = 'reconnecting';
  private lastMessageTime: number = Date.now();
  private isSimulationActive = false;

  constructor() {
    this.connect();
    this.startStaleWatcher();
  }

  public getStatus() {
    return this.status;
  }

  public subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public subscribeStatus(listener: StatusListener) {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  private setStatus(newStatus: 'connected' | 'reconnecting' | 'simulated' | 'stale') {
    this.status = newStatus;
    this.statusListeners.forEach((fn) => fn(newStatus));
  }

  private connect() {
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    // In dev, target localhost:8000 or current host
    const host = window.location.port === '5173' ? '127.0.0.1:8008' : window.location.host;
    const wsUrl = `${protocol}//${host}/ws/live`;

    try {
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        this.retryCount = 0;
        this.setStatus('connected');
        this.stopClientSimulation();
        this.startHeartbeat();
      };

      this.socket.onmessage = (event) => {
        this.lastMessageTime = Date.now();
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'pong') return;
          this.broadcast(data);
        } catch (e) {
          console.error('Failed to parse WebSocket message', e);
        }
      };

      this.socket.onerror = () => {
        // Fall back to client-side simulation on connection refusal
        this.handleDisconnect();
      };

      this.socket.onclose = () => {
        this.handleDisconnect();
      };
    } catch {
      this.handleDisconnect();
    }
  }

  private handleDisconnect() {
    this.stopHeartbeat();
    if (!this.isSimulationActive) {
      this.startClientSimulation();
    }

    const delay = Math.min(1000 * Math.pow(1.5, this.retryCount), 10000);
    this.retryCount++;
    this.setStatus('simulated');

    clearTimeout(this.reconnectTimeout);
    this.reconnectTimeout = setTimeout(() => {
      this.setStatus('reconnecting');
      this.connect();
    }, delay);
  }

  private startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatInterval = setInterval(() => {
      if (this.socket && this.socket.readyState === WebSocket.OPEN) {
        this.socket.send('ping');
      }
    }, 15000);
  }

  private stopHeartbeat() {
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
  }

  private startStaleWatcher() {
    setInterval(() => {
      if (this.status === 'connected' && Date.now() - this.lastMessageTime > 12000) {
        this.setStatus('stale');
      }
    }, 4000);
  }

  // --- Resilient Client Simulation Fallback ---
  private clientSimulationState = {
    step: 0,
    temp: 28.0,
    moisture: 43.0,
    waterUsage: 1240.0,
    activePumps: 1,
  };

  private startClientSimulation() {
    this.isSimulationActive = true;
    this.simInterval = setInterval(() => {
      this.clientSimulationState.step++;
      const s = this.clientSimulationState.step;
      const tempVar = Math.sin(s * 0.1) * 0.4 + (Math.random() * 0.2 - 0.1);
      const moistureVar = Math.cos(s * 0.12) * 0.3;

      this.clientSimulationState.temp = +(28.0 + tempVar).toFixed(1);
      this.clientSimulationState.moisture = +(43.0 + moistureVar).toFixed(1);
      this.clientSimulationState.waterUsage = +(this.clientSimulationState.waterUsage + 0.8).toFixed(1);

      this.broadcast({
        ambient_temp: this.clientSimulationState.temp,
        avg_soil_moisture: this.clientSimulationState.moisture,
        water_usage_today_l: this.clientSimulationState.waterUsage,
        active_irrigation_count: this.clientSimulationState.activePumps,
        timestamp: new Date().toISOString(),
        is_demo: true,
      });
    }, 3000);
  }

  private stopClientSimulation() {
    this.isSimulationActive = false;
    if (this.simInterval) {
      clearInterval(this.simInterval);
      this.simInterval = null;
    }
  }

  private broadcast(data: Partial<DashboardOverviewData>) {
    this.listeners.forEach((fn) => fn(data));
  }

  public forceReconnect() {
    if (this.socket) {
      this.socket.close();
    }
    this.retryCount = 0;
    this.connect();
  }
}

export const telemetryService = new LiveTelemetryService();
