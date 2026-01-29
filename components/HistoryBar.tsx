
import React from 'react';
import { HistoryItem } from '../types';

interface HistoryBarProps {
  history: HistoryItem[];
}

const HistoryBar: React.FC<HistoryBarProps> = ({ history }) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar">
      <div className="text-slate-400 text-xs font-bold uppercase tracking-wider shrink-0 pr-2">History:</div>
      {history.length === 0 && <span className="text-slate-600 italic text-sm">No rounds yet</span>}
      {history.map((item) => (
        <div 
          key={item.id}
          className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 shadow-sm border ${
            item.multiplier >= 10 ? 'bg-purple-900/40 border-purple-500 text-purple-300' :
            item.multiplier >= 2 ? 'bg-blue-900/40 border-blue-500 text-blue-300' :
            'bg-slate-800 border-slate-700 text-slate-300'
          }`}
        >
          {item.multiplier.toFixed(2)}x
        </div>
      ))}
    </div>
  );
};

export default HistoryBar;
