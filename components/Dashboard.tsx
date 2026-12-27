import React, { useMemo, useState } from 'react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { MedicalRecord, Metric, Screen } from '../types';
import { countAttentionMetrics, sortMetricsForDashboard } from '../utils/healthData';

interface DashboardProps {
  darkMode: boolean;
  records: MedicalRecord[];
  metrics: Metric[];
  onMetricClick: (metric: Metric) => void;
  onNavigate: (screen: Screen) => void;
}

interface MetricCardProps {
  metric: Metric;
  darkMode: boolean;
  onMetricClick: (metric: Metric) => void;
}

const MetricCard: React.FC<MetricCardProps> = ({ metric, darkMode, onMetricClick }) => {
  const isAttention = metric.status === 'critical' || metric.status === 'warning';
  const primaryColor = isAttention ? '#ff4444' : darkMode ? '#34ff14' : '#11768d';
  const textColor = darkMode ? 'text-white' : 'text-slate-900';
  const subTextColor = darkMode ? 'text-gray-400' : 'text-slate-500';
  const cardBg = darkMode
    ? 'bg-surface-dark border-white/5'
    : 'bg-white border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)]';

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

  const lastDate =
    metric.history && metric.history.length > 0
      ? metric.history[metric.history.length - 1].date
      : 'N/A';

  const sparklineData = metric.history.map((h) => ({ val: h.value }));
  const showSparkline = Boolean(metric.hasChart) && sparklineData.length > 1;

  return (
    <button
      type="button"
      onClick={() => onMetricClick(metric)}
      className={`text-left rounded-2xl p-3 h-32 flex flex-col justify-between relative overflow-hidden cursor-pointer active:scale-[0.98] transition-all border ${cardBg}`}
    >
      <div className="flex justify-between items-start z-10 w-full">
        <span className={`text-[10px] font-bold uppercase tracking-wider truncate max-w-[80%] ${subTextColor}`}>
          {metric.title}
        </span>
        <div className={`w-1.5 h-1.5 rounded-full ${getStatusColor(metric.status)}`} />
      </div>

      <div className="z-10 mt-1">
        <div className="flex flex-wrap items-baseline gap-x-1">
          <span className={`text-xl font-bold tracking-tighter ${textColor}`}>{metric.value}</span>
          <span className={`text-[10px] font-medium ${subTextColor}`}>{metric.unit}</span>
        </div>
      </div>

      {showSparkline && (
        <div className="absolute bottom-0 left-0 right-0 h-12 w-full opacity-20 pointer-events-none">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparklineData}>
              <defs>
                <linearGradient id={`grad-${metric.id}-${darkMode}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={primaryColor} stopOpacity={0.5} />
                  <stop offset="95%" stopColor={primaryColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="val"
                stroke={primaryColor}
                fillOpacity={1}
                fill={`url(#grad-${metric.id}-${darkMode})`}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="flex justify-between items-end mt-1 z-10 w-full">
        {metric.trend ? (
          <div className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-md ${darkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
            <span
              className={`material-symbols-outlined text-[10px] ${
                metric.trend === 'up'
                  ? 'text-red-500'
                  : metric.trend === 'down'
                  ? 'text-green-500'
                  : 'text-slate-400'
              }`}
            >
              {metric.trend === 'up'
                ? 'trending_up'
                : metric.trend === 'down'
                ? 'trending_down'
                : 'trending_flat'}
            </span>
            {metric.trendValue && (
              <span className={`text-[9px] font-bold ${textColor}`}>{metric.trendValue}</span>
            )}
          </div>
        ) : (
          <div className={`h-4 px-1.5 rounded-md flex items-center ${darkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
            <span className={`text-[9px] font-bold ${getStatusTextColor(metric.status)}`}>
              {metric.status}
            </span>
          </div>
        )}
        <span className={`text-[9px] font-medium truncate max-w-[48%] ${subTextColor}`}>{lastDate}</span>
      </div>
    </button>
  );
};

const Dashboard: React.FC<DashboardProps> = ({
  darkMode,
  records,
  metrics,
  onMetricClick,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'All' | 'Vitals' | 'Labs' | 'Imaging'>('All');
  const [prioritizeAttention, setPrioritizeAttention] = useState<boolean>(false);

  const orderedMetrics = useMemo(
    () => sortMetricsForDashboard(metrics, prioritizeAttention),
    [metrics, prioritizeAttention]
  );

  const vitals = orderedMetrics.filter((m) => m.category === 'vitals');
  const labs = orderedMetrics.filter((m) => m.category === 'labs');
  const body = orderedMetrics.filter((m) => m.category === 'body');
  const imagingRecords = records.filter((r) => r.type === 'imaging');
  const attentionCount = useMemo(() => countAttentionMetrics(metrics), [metrics]);

  const textColor = darkMode ? 'text-white' : 'text-slate-900';
  const subTextColor = darkMode ? 'text-gray-400' : 'text-slate-500';
  const cardBg = darkMode
    ? 'bg-surface-dark border-white/5'
    : 'bg-white border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)]';

  const tabs: Array<'All' | 'Vitals' | 'Labs' | 'Imaging'> = ['All', 'Vitals', 'Labs', 'Imaging'];

  return (
    <>
      <div
        className={`sticky top-0 z-30 pt-6 pb-2 px-6 transition-colors duration-300 ${
          darkMode ? 'bg-background-dark' : 'bg-background-light'
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate(Screen.PROFILE)}
              aria-label="Open profile"
              className="h-10 w-10 rounded-full overflow-hidden border border-slate-200 cursor-pointer flex items-center justify-center bg-primary/10 text-primary font-bold"
            >
              AD
            </button>
            <button
              type="button"
              onClick={() => onNavigate(Screen.IMPORT)}
              aria-label="Scan medical document"
              className={`h-10 w-10 rounded-full flex items-center justify-center border ${
                darkMode ? 'border-white/20 bg-white/5' : 'border-slate-300 text-slate-600'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">center_focus_weak</span>
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPrioritizeAttention((v) => !v)}
              aria-label="Sort metrics by attention priority"
              title={prioritizeAttention ? 'Sorted: Alerts first' : 'Sort: Alerts first'}
              className={`h-10 w-10 rounded-full flex items-center justify-center border transition-colors ${
                prioritizeAttention
                  ? darkMode
                    ? 'border-primary-dark bg-primary-dark/15 text-primary-dark'
                    : 'border-primary bg-primary/10 text-primary'
                  : darkMode
                  ? 'border-white/20 bg-white/5'
                  : 'border-slate-300 text-slate-600'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">sort</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate(Screen.IMPORT)}
              aria-label="Add or import record"
              className={`h-10 w-10 rounded-full flex items-center justify-center border ${
                darkMode
                  ? 'border-primary-dark bg-primary-dark text-black'
                  : 'border-slate-800 bg-slate-900 text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
            </button>
          </div>
        </div>

        <h1 className={`text-3xl font-bold tracking-tight mb-4 ${textColor}`}>My Records</h1>

        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2">
          {tabs.map((tab) => (
            <button
              type="button"
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap
                ${
                  activeTab === tab
                    ? darkMode
                      ? 'bg-primary-dark text-black shadow-neon'
                      : 'bg-primary text-white shadow-md'
                    : darkMode
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <main className="w-full px-4 pt-2 flex flex-col gap-6 pb-36">
        <div
          className={`rounded-3xl p-4 flex items-center gap-4 ${
            attentionCount > 0
              ? darkMode
                ? 'bg-red-500/10 border border-red-500/20'
                : 'bg-red-50 border border-red-100'
              : darkMode
              ? 'bg-primary-dark/10'
              : 'bg-primary/5'
          }`}
        >
          <div
            className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
              attentionCount > 0
                ? 'bg-alert text-white'
                : darkMode
                ? 'bg-primary-dark text-black'
                : 'bg-primary text-white'
            }`}
          >
            <span className="material-symbols-outlined">
              {attentionCount > 0 ? 'priority_high' : 'auto_awesome'}
            </span>
          </div>
          <div>
            <p className={`text-sm font-bold ${textColor}`}>
              {attentionCount > 0
                ? `${attentionCount} metric${attentionCount > 1 ? 's' : ''} need attention`
                : 'All tracked metrics look stable'}
            </p>
            <p className={`text-xs ${subTextColor}`}>
              {records.length} stored record{records.length === 1 ? '' : 's'} • Tap any card to view history or log a reading.
            </p>
          </div>
        </div>

        {(activeTab === 'All' || activeTab === 'Vitals') && vitals.length > 0 && (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <h3 className={`text-xs font-bold tracking-[0.15em] uppercase ${subTextColor}`}>Vitals</h3>
              {prioritizeAttention && (
                <span className={`text-[10px] font-bold ${darkMode ? 'text-primary-dark' : 'text-primary'}`}>
                  Alerts first
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {vitals.map((metric) => (
                <MetricCard
                  key={metric.id}
                  metric={metric}
                  darkMode={darkMode}
                  onMetricClick={onMetricClick}
                />
              ))}
            </div>
          </section>
        )}

        {(activeTab === 'All' || activeTab === 'Labs') && labs.length > 0 && (
          <section className="flex flex-col gap-3">
            <h3 className={`text-xs font-bold tracking-[0.15em] uppercase px-1 ${subTextColor}`}>Labs</h3>
            <div className="grid grid-cols-3 gap-2">
              {labs.map((metric) => (
                <MetricCard
                  key={metric.id}
                  metric={metric}
                  darkMode={darkMode}
                  onMetricClick={onMetricClick}
                />
              ))}
            </div>
          </section>
        )}

        {(activeTab === 'All' || activeTab === 'Imaging') && (
          <section className="flex flex-col gap-3">
            <h3 className={`text-xs font-bold tracking-[0.15em] uppercase px-1 ${subTextColor}`}>
              Recent Imaging
            </h3>
            {imagingRecords.length === 0 ? (
              <div className={`rounded-2xl border p-4 text-center text-xs ${subTextColor} ${cardBg}`}>
                No imaging records yet. Use + to add one.
              </div>
            ) : (
              imagingRecords.slice(0, 3).map((rec) => (
                <button
                  type="button"
                  key={rec.id}
                  onClick={() => onNavigate(Screen.RECORDS)}
                  className={`text-left flex items-center gap-4 rounded-2xl border p-3 pr-4 hover:opacity-90 transition-opacity cursor-pointer ${cardBg}`}
                >
                  <div
                    className={`w-16 h-16 shrink-0 rounded-xl overflow-hidden relative border flex items-center justify-center ${
                      darkMode ? 'bg-black border-white/10' : 'bg-slate-100 border-slate-200'
                    }`}
                  >
                    {rec.imageUrl ? (
                      <img src={rec.imageUrl} alt={rec.title} className="w-full h-full object-cover" />
                    ) : (
                      <span
                        className={`material-symbols-outlined text-3xl ${
                          darkMode ? 'text-primary-dark/60' : 'text-primary/60'
                        }`}
                      >
                        radiology
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col justify-center flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1 gap-2">
                      <span className={`text-sm font-bold truncate ${textColor}`}>{rec.title}</span>
                      <span className={`text-[10px] whitespace-nowrap ${subTextColor}`}>{rec.date}</span>
                    </div>
                    <p className={`text-[10px] leading-snug line-clamp-2 ${subTextColor}`}>
                      {rec.details || rec.facility}
                    </p>
                  </div>
                </button>
              ))
            )}
          </section>
        )}

        {(activeTab === 'All' || activeTab === 'Vitals') && body.length > 0 && (
          <section className="flex flex-col gap-3">
            <h3 className={`text-xs font-bold tracking-[0.15em] uppercase px-1 ${subTextColor}`}>Body</h3>
            <div className="grid grid-cols-2 gap-2">
              {body.map((metric) => (
                <MetricCard
                  key={metric.id}
                  metric={metric}
                  darkMode={darkMode}
                  onMetricClick={onMetricClick}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
};

export default Dashboard;
