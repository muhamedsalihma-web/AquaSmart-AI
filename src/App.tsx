import { useState, useEffect, useCallback } from 'react';
import { 
  Droplets, 
  Thermometer, 
  Wind, 
  Sun, 
  LayoutDashboard, 
  Activity, 
  Database, 
  Bell,
  Menu,
  X,
  RefreshCw
} from 'lucide-react';
import { SensorCard } from './components/SensorCard';
import { IrrigationChart } from './components/IrrigationChart';
import { AIAdvisor } from './components/AIAdvisor';
import { ControlPanel } from './components/ControlPanel';
import { SensorData, IrrigationAdvice, ValveStatus } from './types';
import { getIrrigationAdvice } from './lib/gemini';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const INITIAL_VALVES: ValveStatus[] = [
  { id: 'v1', name: 'North Field Valve', isOpen: false, lastOpened: '2h ago' },
  { id: 'v2', name: 'South Orchard Valve', isOpen: false, lastOpened: '5h ago' },
  { id: 'v3', name: 'Greenhouse Sprinklers', isOpen: false, lastOpened: '1h ago' },
];

export default function App() {
  const [sensorHistory, setSensorHistory] = useState<SensorData[]>([]);
  const [advice, setAdvice] = useState<IrrigationAdvice | null>(null);
  const [valves, setValves] = useState<ValveStatus[]>(INITIAL_VALVES);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Initialize sensor history
  useEffect(() => {
    const initialData: SensorData[] = Array.from({ length: 24 }, (_, i) => ({
      timestamp: `${i}:00`,
      moisture: 45 + Math.random() * 10,
      temperature: 22 + Math.random() * 5,
      humidity: 60 + Math.random() * 10,
      light: 500 + Math.random() * 200,
    }));
    setSensorHistory(initialData);
  }, []);

  // Simulate real-time data
  useEffect(() => {
    const interval = setInterval(() => {
      setSensorHistory(prev => {
        const last = prev[prev.length - 1];
        const now = new Date();
        const timestamp = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        const newData: SensorData = {
          timestamp,
          moisture: Math.max(0, Math.min(100, last.moisture + (Math.random() - 0.5) * 2)),
          temperature: Math.max(10, Math.min(45, last.temperature + (Math.random() - 0.5))),
          humidity: Math.max(20, Math.min(90, last.humidity + (Math.random() - 0.5) * 3)),
          light: Math.max(0, Math.min(1000, last.light + (Math.random() - 0.5) * 50)),
        };

        return [...prev.slice(-49), newData];
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchAdvice = useCallback(async () => {
    if (sensorHistory.length === 0) return;
    setIsLoadingAdvice(true);
    try {
      const newAdvice = await getIrrigationAdvice(sensorHistory);
      setAdvice(newAdvice);
    } catch (error) {
      console.error("Failed to fetch AI advice", error);
    } finally {
      setIsLoadingAdvice(false);
    }
  }, [sensorHistory]);

  // Fetch AI advice periodically
  useEffect(() => {
    const interval = setInterval(fetchAdvice, 60000); // Every minute
    fetchAdvice(); // Initial fetch
    return () => clearInterval(interval);
  }, [fetchAdvice]);

  const toggleValve = (id: string) => {
    setValves(prev => prev.map(v => 
      v.id === id ? { ...v, isOpen: !v.isOpen, lastOpened: !v.isOpen ? 'Just now' : v.lastOpened } : v
    ));
  };

  const latest = sensorHistory[sensorHistory.length - 1] || {
    moisture: 0,
    temperature: 0,
    humidity: 0,
    light: 0
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-600 rounded-lg">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-lg tracking-tight">AquaSmart AI</h1>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      <div className="flex">
        {/* Sidebar Navigation */}
        <aside className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-400 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          <div className="p-6 flex flex-col h-full">
            <div className="hidden lg:flex items-center gap-3 mb-10">
              <div className="p-2 bg-blue-600 rounded-xl shadow-lg shadow-blue-600/20">
                <Droplets className="w-6 h-6 text-white" />
              </div>
              <h1 className="font-bold text-xl text-white tracking-tight">AquaSmart AI</h1>
            </div>

            <nav className="space-y-1 flex-1">
              <NavItem icon={LayoutDashboard} label="Dashboard" active />
              <NavItem icon={Activity} label="Live Sensors" />
              <NavItem icon={Database} label="Historical Data" />
              <NavItem icon={Bell} label="Alerts" badge="2" />
            </nav>

            <div className="pt-6 border-t border-slate-800">
              <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
                  System Status
                </p>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-slate-300">All Systems Nominal</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
                Field Optimization Dashboard
              </h2>
              <p className="text-slate-500 font-medium">
                Real-time monitoring for North Sector • Farm ID: #2941
              </p>
            </div>
            <button 
              onClick={fetchAdvice}
              disabled={isLoadingAdvice}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={cn("w-4 h-4", isLoadingAdvice && "animate-spin")} />
              Refresh AI Analysis
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* Left Column: Sensors & Charts */}
            <div className="lg:col-span-8 space-y-6 lg:space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <SensorCard 
                  label="Soil Moisture" 
                  value={latest.moisture.toFixed(1)} 
                  unit="%" 
                  icon={Droplets} 
                  trend={latest.moisture > 40 ? 'stable' : 'down'}
                />
                <SensorCard 
                  label="Temperature" 
                  value={latest.temperature.toFixed(1)} 
                  unit="°C" 
                  icon={Thermometer} 
                  trend="up"
                />
                <SensorCard 
                  label="Humidity" 
                  value={latest.humidity.toFixed(0)} 
                  unit="%" 
                  icon={Wind} 
                />
                <SensorCard 
                  label="Light Level" 
                  value={latest.light.toFixed(0)} 
                  unit="Lux" 
                  icon={Sun} 
                />
              </div>

              <IrrigationChart data={sensorHistory} />

              <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight mb-4">
                  Active Alerts
                </h3>
                <div className="space-y-3">
                  <AlertItem 
                    type="warning" 
                    title="Low Moisture Detected" 
                    time="12 mins ago" 
                    description="North Field moisture dropped below 35%. AI suggests immediate action."
                  />
                  <AlertItem 
                    type="info" 
                    title="System Update" 
                    time="2 hours ago" 
                    description="AI model updated to v2.4. Improved predictive accuracy for evening cycles."
                  />
                </div>
              </div>
            </div>

            {/* Right Column: AI & Controls */}
            <div className="lg:col-span-4 space-y-6 lg:space-y-8">
              <AIAdvisor advice={advice} isLoading={isLoadingAdvice} />
              <ControlPanel valves={valves} onToggle={toggleValve} />
              
              <div className="p-6 bg-blue-600 rounded-xl text-white shadow-xl shadow-blue-600/20">
                <h3 className="font-bold text-lg mb-2">Water Conservation Tip</h3>
                <p className="text-blue-100 text-sm leading-relaxed mb-4">
                  Watering between 4 AM and 7 AM reduces evaporation by up to 30%. Your current AI schedule is optimized for this window.
                </p>
                <button className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition-colors">
                  VIEW CONSERVATION REPORT
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function NavItem({ icon: Icon, label, active, badge }: { icon: any, label: string, active?: boolean, badge?: string }) {
  return (
    <a 
      href="#" 
      className={cn(
        "flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all",
        active ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "hover:bg-slate-800 text-slate-400 hover:text-slate-200"
      )}
    >
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5" />
        {label}
      </div>
      {badge && (
        <span className="px-1.5 py-0.5 bg-rose-500 text-white text-[10px] rounded-md">
          {badge}
        </span>
      )}
    </a>
  );
}

function AlertItem({ type, title, time, description }: { type: 'warning' | 'info', title: string, time: string, description: string }) {
  return (
    <div className="flex gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
      <div className={cn(
        "mt-1 w-2 h-2 rounded-full shrink-0",
        type === 'warning' ? "bg-amber-500" : "bg-blue-500"
      )} />
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h4 className="text-sm font-bold text-slate-900">{title}</h4>
          <span className="text-[10px] font-bold text-slate-400 uppercase">{time}</span>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed font-medium">
          {description}
        </p>
      </div>
    </div>
  );
}
