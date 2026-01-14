import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Metric } from '../types';

interface MetricDetailsProps {
  metric: Metric;
  onBack: () => void;
  darkMode: boolean;
}

const MetricDetails: React.FC<MetricDetailsProps> = ({ metric, onBack, darkMode }) => {
  const isCritical = metric.status === 'critical' || metric.status === 'warning';
  const color = isCritical ? '#ef4444' : (darkMode ? '#34ff14' : '#11768d');

  return (
    <div className={`min-h-screen pb-safe ${darkMode ? 'bg-[#0B0E11] text-white' : 'bg-[#f9fafa] text-slate-900'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-30 px-4 py-3 flex items-center gap-4 backdrop-blur-xl border-b ${darkMode ? 'bg-[#0B0E11]/80 border-white/5' : 'bg-white/80 border-slate-200'}`}>
        <button 
          onClick={onBack}
          className={`p-2 rounded-full ${darkMode ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-bold leading-tight">{metric.title}</h1>
          <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{metric.category.toUpperCase()}</p>
        </div>
        <button className={`p-2 rounded-full ${darkMode ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}>
          <span className="material-symbols-outlined">more_vert</span>
        </button>
      </header>

      <main className="p-4 space-y-6">
        {/* Big Value Card */}
        <div className={`p-6 rounded-3xl flex flex-col items-center justify-center text-center shadow-lg border relative overflow-hidden
          ${darkMode ? 'bg-surface-dark border-white/5' : 'bg-white border-slate-100'}`}
        >
           {/* Background Glow */}
           <div className="absolute inset-0 opacity-20 pointer-events-none" 
             style={{ background: `radial-gradient(circle at center, ${color}, transparent 70%)` }}>
           </div>

           <div className={`text-sm font-bold uppercase tracking-wider mb-2 px-3 py-1 rounded-full border
             ${metric.status === 'normal' || metric.status === 'optimal' 
               ? (darkMode ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-teal-50 text-teal-700 border-teal-100')
               : (darkMode ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-red-50 text-red-600 border-red-100')
             }`}
           >
             {metric.status}
           </div>
           
           <div className="flex items-baseline gap-2 mt-2">
             <span className="text-6xl font-extrabold tracking-tighter">{metric.value}</span>
             <span className={`text-xl font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{metric.unit}</span>
           </div>

           {metric.trend && (
             <div className="flex items-center gap-1 mt-3 font-medium text-sm">
                <span className="material-symbols-outlined text-[18px]">
                  {metric.trend === 'up' ? 'trending_up' : metric.trend === 'down' ? 'trending_down' : 'trending_flat'}
                </span>
                <span>{metric.trendValue || 'Stable'} this week</span>
             </div>
           )}
        </div>

        {/* Chart Section */}
        <section>
          <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 px-1 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Trend Analysis</h3>
          <div className={`h-64 w-full rounded-2xl p-4 border ${darkMode ? 'bg-surface-dark border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metric.history}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? '#333' : '#eee'} />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: darkMode ? '#666' : '#999', fontSize: 10}} 
                  dy={10}
                />
                <YAxis 
                  hide={true} 
                  domain={['dataMin - 10', 'dataMax + 10']}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: darkMode ? '#161B22' : '#fff', 
                    border: 'none', 
                    borderRadius: '8px', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
                  }}
                  itemStyle={{ color: darkMode ? '#fff' : '#000' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke={color} 
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                  strokeWidth={3} 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* History List */}
        <section>
          <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 px-1 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>History</h3>
          <div className="flex flex-col gap-3">
            {[...metric.history].reverse().map((item, index) => (
              <div key={index} className={`flex items-center justify-between p-4 rounded-xl border transition-all active:scale-[0.99]
                ${darkMode ? 'bg-surface-dark border-white/5 hover:bg-white/5' : 'bg-white border-slate-100 shadow-sm hover:border-primary/30'}`}
              >
                <div className="flex flex-col gap-1">
                  <span className={`text-sm font-bold ${darkMode ? 'text-slate-200' : 'text-slate-900'}`}>{item.date}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[12px] opacity-50">description</span>
                    <span className="text-xs opacity-50 font-medium">{item.source}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className={`text-lg font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>{item.value}</span>
                    <span className={`text-xs ml-1 font-medium ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{metric.unit}</span>
                  </div>
                  <span className="material-symbols-outlined text-slate-400 text-[18px]">chevron_right</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default MetricDetails;