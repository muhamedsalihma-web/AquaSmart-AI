import React from 'react';
import { Droplets, Power, History, Settings2 } from 'lucide-react';
import { ValveStatus } from '../types';
import { cn } from '../lib/utils';

interface ControlPanelProps {
  valves: ValveStatus[];
  onToggle: (id: string) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ valves, onToggle }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 border-bottom border-slate-100 bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Settings2 className="w-4 h-4 text-slate-500" />
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-tight">
            Manual Override Control
          </h3>
        </div>
        <History className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600 transition-colors" />
      </div>
      <div className="divide-y divide-slate-100">
        {valves.map((valve) => (
          <div key={valve.id} className="p-4 flex items-center justify-between group hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-3">
              <div className={cn(
                "p-2 rounded-lg transition-colors",
                valve.isOpen ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-400"
              )}>
                <Droplets className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{valve.name}</p>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                  {valve.isOpen ? 'Flowing' : 'Closed'} • {valve.lastOpened || 'Never'}
                </p>
              </div>
            </div>
            <button
              onClick={() => onToggle(valve.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95",
                valve.isOpen 
                  ? "bg-rose-50 text-rose-600 hover:bg-rose-100" 
                  : "bg-slate-900 text-white hover:bg-slate-800"
              )}
            >
              <Power className="w-3 h-3" />
              {valve.isOpen ? 'STOP' : 'START'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
