import React from 'react';
import { Project } from '../types';

interface AnalyticsProps {
  projects: Project[];
}

const Analytics: React.FC<AnalyticsProps> = ({ projects }) => {
  const total = projects.length;
  if (total === 0) return null;

  const sold = projects.filter(p => p.status === 'SOLD').length;
  const done = projects.filter(p => p.status === 'DONE').length;
  const wip = projects.filter(p => p.status === 'WIP').length;
  
  const completionRate = Math.round(((sold + done) / total) * 100);

  // Mock activity data
  const activity = [2, 5, 3, 8, 4, 9, 2, 4, 6, 12, 5, 8];

  return (
    <div className="flex flex-col h-full justify-between">
      <div className="mb-4">
        <h3 className="text-[10px] uppercase tracking-widest text-gray-500 mb-2">Completion Index</h3>
        <div className="flex items-center space-x-4">
          <div className="relative w-16 h-16 flex items-center justify-center">
             <svg className="w-full h-full -rotate-90">
                <circle cx="32" cy="32" r="28" fill="none" stroke="#1a0505" strokeWidth="4" />
                <circle 
                  cx="32" cy="32" r="28" 
                  fill="none" 
                  stroke="#ef4444" 
                  strokeWidth="4" 
                  strokeDasharray={`${(completionRate / 100) * 175} 175`}
                  className="drop-shadow-[0_0_4px_rgba(239,68,68,0.5)]"
                />
             </svg>
             <span className="absolute font-mono text-xs text-red-500">{completionRate}%</span>
          </div>
          <div className="flex flex-col space-y-1">
             <div className="text-xs text-gray-400"><span className="text-red-500 font-bold">{sold}</span> LIQUIDATED</div>
             <div className="text-xs text-gray-400"><span className="text-white font-bold">{done}</span> COMPLETED</div>
             <div className="text-xs text-gray-400"><span className="text-gray-500 font-bold">{wip}</span> ACTIVE</div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-[10px] uppercase tracking-widest text-gray-500 mb-2">Activity Waveform</h3>
        <div className="flex items-end justify-between h-16 gap-1">
          {activity.map((val, i) => (
            <div 
              key={i} 
              className="w-full bg-red-900/20 hover:bg-red-500/50 transition-colors"
              style={{ height: `${(val / 12) * 100}%` }}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
