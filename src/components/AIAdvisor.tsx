import React from 'react';
import { Brain, Sparkles, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { IrrigationAdvice } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface AIAdvisorProps {
  advice: IrrigationAdvice | null;
  isLoading: boolean;
}

export const AIAdvisor: React.FC<AIAdvisorProps> = ({ advice, isLoading }) => {
  if (isLoading) {
    return (
      <div className="p-6 bg-slate-900 rounded-xl border border-slate-800 animate-pulse">
        <div className="flex items-center gap-3 mb-4">
          <Brain className="w-5 h-5 text-blue-400" />
          <div className="h-4 w-32 bg-slate-800 rounded" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-full bg-slate-800 rounded" />
          <div className="h-3 w-2/3 bg-slate-800 rounded" />
        </div>
      </div>
    );
  }

  if (!advice) return null;

  const getStatusConfig = (rec: string) => {
    switch (rec) {
      case 'WATER_NOW':
        return {
          icon: AlertCircle,
          color: 'text-amber-400',
          bg: 'bg-amber-400/10',
          border: 'border-amber-400/20',
          label: 'Action Required',
          action: 'Irrigation Recommended'
        };
      case 'SATURATED':
        return {
          icon: CheckCircle2,
          color: 'text-emerald-400',
          bg: 'bg-emerald-400/10',
          border: 'border-emerald-400/20',
          label: 'Optimal State',
          action: 'Soil Saturated'
        };
      default:
        return {
          icon: Clock,
          color: 'text-blue-400',
          bg: 'bg-blue-400/10',
          border: 'border-blue-400/20',
          label: 'Monitoring',
          action: 'Wait / Optimal'
        };
    }
  };

  const config = getStatusConfig(advice.recommendation);
  const StatusIcon = config.icon;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 bg-slate-900 rounded-xl border border-slate-800 shadow-xl"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <Brain className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              AI Optimization Engine
            </h3>
            <p className="text-[10px] text-slate-500 font-mono">GEMINI-3-FLASH-PREVIEW</p>
          </div>
        </div>
        <div className={cn(
          "flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider",
          config.bg, config.color, config.border
        )}>
          <StatusIcon className="w-3 h-3" />
          {config.label}
        </div>
      </div>

      <div className="mb-6">
        <h4 className={cn("text-xl font-bold mb-2", config.color)}>
          {config.action}
        </h4>
        <p className="text-sm text-slate-400 leading-relaxed font-medium">
          {advice.reasoning}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-800">
        <div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
            Confidence
          </p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 rounded-full" 
                style={{ width: `${advice.confidence * 100}%` }}
              />
            </div>
            <span className="text-xs font-mono text-slate-300">
              {(advice.confidence * 100).toFixed(0)}%
            </span>
          </div>
        </div>
        {advice.nextScheduledWatering && (
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
              Estimated Next
            </p>
            <p className="text-xs font-mono text-slate-300">
              {advice.nextScheduledWatering}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
