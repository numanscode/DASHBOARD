import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, subValue, trend }) => {
  return (
    <div className="glass-panel group relative flex flex-col justify-between p-4 h-32 overflow-hidden transition-all duration-300 hover:border-red-500/40">
      <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:opacity-100 transition-opacity">
        <div className="w-1 h-1 bg-red-500 mb-1"></div>
        <div className="w-1 h-1 bg-red-500 mb-1"></div>
        <div className="w-1 h-1 bg-red-500"></div>
      </div>

      <span className="text-xs uppercase tracking-[0.2em] text-gray-500 font-semibold group-hover:text-red-400 transition-colors">
        {label}
      </span>

      <div className="flex items-end justify-between mt-2">
        <span className="font-mono text-4xl font-light text-gray-100 tracking-tighter group-hover:text-white group-hover:drop-shadow-[0_0_5px_rgba(255,0,0,0.5)] transition-all">
          {value}
        </span>
      </div>

      <div className="w-full h-[1px] bg-red-900/30 mt-auto mb-2 group-hover:bg-red-500/50 transition-colors"></div>

      <span className="text-[10px] font-mono text-gray-600 uppercase">
        {subValue || "NO DATA"}
      </span>
      
      {/* Glow effect on hover */}
      <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-red-600/10 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
    </div>
  );
};

export default MetricCard;
