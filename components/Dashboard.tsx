import React, { useState } from 'react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { MedicalRecord, Metric, Screen } from '../types';

interface DashboardProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  records: MedicalRecord[];
  metrics: Metric[];
  onMetricClick: (metric: Metric) => void;
  onNavigate: (screen: Screen) => void;
}

// Mock Data for Charts (simplified for small cards)
const heartRateData = [
  { val: 68 }, { val: 72 }, { val: 70 },
  { val: 75 }, { val: 72 }, { val: 68 },
  { val: 71 }, { val: 72 }
];

interface MetricCardProps {
  metric: Metric;
  darkMode: boolean;
  onMetricClick: (metric: Metric) => void;
}

const MetricCard: React.FC<MetricCardProps> = ({ metric, darkMode, onMetricClick }) => {
  // Colors
  const primaryColor = darkMode ? '#34ff14' : '#11768d';
  const textColor = darkMode ? 'text-white' : 'text-slate-900';
  const subTextColor = darkMode ? 'text-gray-400' : 'text-slate-500';
  const cardBg = darkMode ? 'bg-surface-dark border-white/5' : 'bg-white border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)]';

  // Helper to get status color
  const getStatusColor = (status: string) => {
    if (status === 'critical') return 'bg-alert';
    if (status === 'warning') return 'bg-orange-400';
    if (darkMode) return 'bg-primary-dark shadow-neon';
    return 'bg-primary';
  };

  const getStatusTextColor = (status: string) => {
    if (status === 'critical') return 'text-alert';
    if (status === 'warning') return 'text-orange-500';
    return darkMode ? 'text-primary-dark' : 'text-primary';
  };

  const lastDate = metric.history && metric.history.length > 0 
    ? metric.history[metric.history.length - 1].date 
    : 'N/A';

  return (
    <div 
      onClick={() => onMetricClick(metric)}
      className={`rounded-2xl p-3 h-32 flex flex-col justify-between relative overflow-hidden cursor-pointer active:scale-[0.98] transition-all border ${cardBg}`}
    >
      {/* Header */}
      <div className="flex justify-between items-start z-10">
        <span className={`text-[10px] font-bold uppercase tracking-wider truncate max-w-[80%] ${subTextColor}`}>{metric.title}</span>
        <div className={`w-1.5 h-1.5 rounded-full ${getStatusColor(metric.status)}`}></div>
      </div>

      {/* Value */}
      <div className="z-10 mt-1">
         <div className="flex flex-wrap items-baseline gap-x-1">
           <span className={`text-xl font-bold tracking-tighter ${textColor}`}>{metric.value}</span>
           <span className={`text-[10px] font-medium ${subTextColor}`}>{metric.unit}</span>
         </div>
      </div>

      {/* Chart Background (Optional) */}
      {metric.hasChart && (
         <div className="absolute bottom-0 left-0 right-0 h-12 w-full opacity-20 pointer-events-none">
           <ResponsiveContainer width="100%" height="100%">
             <AreaChart data={heartRateData}>
               <defs>
                 <linearGradient id={`grad-${metric.id}-${darkMode}`} x1="0" y1="0" x2="0" y2="1">
                   <stop offset="5%" stopColor={primaryColor} stopOpacity={0.5}/>
                   <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
                 </linearGradient>
               </defs>
               <Area type="monotone" dataKey="val" stroke={primaryColor} fillOpacity={1} fill={`url(#grad-${metric.id}-${darkMode})`} strokeWidth={2} />
             </AreaChart>
           </ResponsiveContainer>
         </div>
      )}

      {/* Footer: Trend & Time */}
      <div className="flex justify-between items-end mt-1 z-10">
         {metric.trend ? (
           <div className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-md ${darkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
              <span className={`material-symbols-outlined text-[10px] ${metric.trend === 'up' ? 'text-red-500' : 'text-green-500'}`}>
                 {metric.trend === 'up' ? 'trending_up' : metric.trend === 'down' ? 'trending_down' : 'trending_flat'}
              </span>
              {metric.trendValue && <span className={`text-[9px] font-bold ${textColor}`}>{metric.trendValue}</span>}
           </div>
         ) : (
           <div className={`h-4 px-1.5 rounded-md flex items-center ${darkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
              <span className={`text-[9px] font-bold ${getStatusTextColor(metric.status)}`}>{metric.status}</span>
           </div>
         )}
         <span className={`text-[9px] font-medium ${subTextColor}`}>{lastDate}</span>
      </div>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ darkMode, setDarkMode, records, metrics = [], onMetricClick, onNavigate }) => {
  const [activeTab, setActiveTab] = useState('All');
  
  // Fallback data so the UI isn't empty if something goes wrong or metrics are empty
  const displayMetrics = metrics && metrics.length > 0 ? metrics : [
      {
        id: 'hr', title: 'Heart Rate', value: 72, unit: 'BPM', status: 'normal', category: 'vitals', hasChart: true,
        history: [{ date: '10:30 AM', value: 72, unit: 'BPM', source: 'Apple Health' }]
      },
       {
        id: 'bp', title: 'Blood Pressure', value: '118/78', unit: 'mmHg', status: 'optimal', category: 'vitals', hasChart: true,
        history: [{ date: 'Yesterday', value: 118, unit: 'mmHg', source: 'Home Monitor' }]
      },
  ];

  const vitals = displayMetrics.filter((m) => m.category === 'vitals');
  const labs = displayMetrics.filter((m) => m.category === 'labs');
  const body = displayMetrics.filter((m) => m.category === 'body');

  const textColor = darkMode ? 'text-white' : 'text-slate-900';
  const subTextColor = darkMode ? 'text-gray-400' : 'text-slate-500';
  const cardBg = darkMode ? 'bg-surface-dark border-white/5' : 'bg-white border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)]';

  const tabs = ['All', 'Vitals', 'Labs', 'Imaging'];

  return (
    <>
      {/* Redesigned Header to match screenshot */}
      <div className={`sticky top-0 z-50 pt-6 pb-2 px-6 transition-colors duration-300 ${darkMode ? 'bg-background-dark' : 'bg-background-light'}`}>
        {/* Top Row: Avatar/Scan Left | Menu/Add Right */}
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
                <div onClick={() => onNavigate(Screen.PROFILE)} className="h-10 w-10 rounded-full overflow-hidden border border-slate-200 cursor-pointer">
                    <img src="https://picsum.photos/200/200" className="w-full h-full object-cover" alt="Profile" />
                </div>
                <button 
                  onClick={() => onNavigate(Screen.IMPORT)}
                  className={`h-10 w-10 rounded-full flex items-center justify-center border ${darkMode ? 'border-white/20 bg-white/5' : 'border-slate-300 text-slate-600'}`}>
                    <span className="material-symbols-outlined text-[20px]">center_focus_weak</span>
                </button>
            </div>
            <div className="flex items-center gap-3">
                <button className={`h-10 w-10 rounded-full flex items-center justify-center border ${darkMode ? 'border-white/20 bg-white/5' : 'border-slate-300 text-slate-600'}`}>
                    <span className="material-symbols-outlined text-[20px]">sort</span>
                </button>
                <button 
                  onClick={() => onNavigate(Screen.IMPORT)}
                  className={`h-10 w-10 rounded-full flex items-center justify-center border ${darkMode ? 'border-white/20 bg-white/5' : 'border-slate-800 bg-slate-900 text-white'}`}>
                    <span className="material-symbols-outlined text-[20px]">add</span>
                </button>
            </div>
        </div>

        {/* Title */}
        <h1 className={`text-3xl font-bold tracking-tight mb-4 ${textColor}`}>My Records</h1>

        {/* Pills / Tabs */}
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2">
            {tabs.map(tab => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap
                        ${activeTab === tab 
                            ? 'bg-primary text-white shadow-md' 
                            : (darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100')}`}
                >
                    {tab}
                </button>
            ))}
        </div>
      </div>

      <main className="w-full px-4 pt-2 flex flex-col gap-6 pb-36">
        
        {/* Recommendation / Highlight Banner (Matching screenshot "Recommended") */}
        <div className={`rounded-3xl p-4 flex items-center gap-4 ${darkMode ? 'bg-primary-dark/10' : 'bg-primary/5'}`}>
             <div className={`h-10 w-10 rounded-full flex items-center justify-center ${darkMode ? 'bg-primary-dark text-black' : 'bg-primary text-white'}`}>
                <span className="material-symbols-outlined">auto_awesome</span>
             </div>
             <div>
                <p className={`text-sm font-bold ${textColor}`}>New Insights Available</p>
                <p className={`text-xs ${subTextColor}`}>Your recent blood work has been analyzed.</p>
             </div>
        </div>

        {/* Vitals Section (3 Columns) */}
        {(activeTab === 'All' || activeTab === 'Vitals') && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h3 className={`text-xs font-bold tracking-[0.15em] uppercase ${subTextColor}`}>Vitals</h3>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {vitals.map((metric) => <MetricCard key={metric.id} metric={metric} darkMode={darkMode} onMetricClick={onMetricClick} />)}
          </div>
        </section>
        )}

        {/* Labs Section (3 Columns) */}
        {(activeTab === 'All' || activeTab === 'Labs') && (
        <section className="flex flex-col gap-3">
           <h3 className={`text-xs font-bold tracking-[0.15em] uppercase px-1 ${subTextColor}`}>Labs</h3>
           <div className="grid grid-cols-3 gap-2">
             {labs.map((metric) => <MetricCard key={metric.id} metric={metric} darkMode={darkMode} onMetricClick={onMetricClick} />)}
           </div>
        </section>
        )}

        {/* Recent Imaging (Full Width) */}
        {(activeTab === 'All' || activeTab === 'Imaging') && (
        <section className="flex flex-col gap-3">
            <h3 className={`text-xs font-bold tracking-[0.15em] uppercase px-1 ${subTextColor}`}>Recent Imaging</h3>
            <div className={`flex items-center gap-4 rounded-2xl border p-3 pr-4 hover:opacity-90 transition-opacity cursor-pointer ${cardBg}`}>
               <div className={`w-16 h-16 shrink-0 rounded-xl overflow-hidden relative border flex items-center justify-center
                  ${darkMode ? 'bg-black border-white/10' : 'bg-slate-100 border-slate-200'}`}>
                  <span className={`material-symbols-outlined text-3xl ${darkMode ? 'text-primary-dark/50' : 'text-primary/50'}`}>radiology</span>
               </div>
               <div className="flex flex-col justify-center flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                     <span className={`text-sm font-bold truncate ${textColor}`}>MRI Lumbar Spine</span>
                     <span className={`text-[10px] whitespace-nowrap ${subTextColor}`}>2d ago</span>
                  </div>
                  <p className={`text-[10px] leading-snug line-clamp-2 ${subTextColor}`}>L4-L5 Disc Herniation noted. No stenosis. Follow up required.</p>
               </div>
            </div>
        </section>
        )}

        {/* Body Section (2 Columns for variety) */}
        {(activeTab === 'All' || activeTab === 'Vitals') && (
        <section className="flex flex-col gap-3">
          <h3 className={`text-xs font-bold tracking-[0.15em] uppercase px-1 ${subTextColor}`}>Body</h3>
          <div className="grid grid-cols-2 gap-2">
             {body.map((metric) => <MetricCard key={metric.id} metric={metric} darkMode={darkMode} onMetricClick={onMetricClick} />)}
          </div>
        </section>
        )}

      </main>
    </>
  );
};

export default Dashboard;