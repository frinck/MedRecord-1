import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Metric, MetricHistoryItem, MetricStatus } from '../types';

interface MetricDetailsProps {
  metric: Metric;
  onBack: () => void;
  onAddReading: (
    metricId: string,
    reading: MetricHistoryItem,
    nextStatus?: MetricStatus
  ) => void;
  darkMode: boolean;
}

const MetricDetails: React.FC<MetricDetailsProps> = ({
  metric,
  onBack,
  onAddReading,
  darkMode,
}) => {
  const [showLogForm, setShowLogForm] = useState(false);
  const [newValue, setNewValue] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 10));
  const [newSource, setNewSource] = useState('Manual Entry');
  const [newStatus, setNewStatus] = useState<MetricStatus>(metric.status);

  const isCritical = metric.status === 'critical' || metric.status === 'warning';
  const color = isCritical ? '#ef4444' : darkMode ? '#34ff14' : '#11768d';

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseFloat(newValue);
    if (!Number.isFinite(parsed)) return;
    onAddReading(
      metric.id,
      {
        date: newDate,
        value: parsed,
        unit: metric.unit,
        source: newSource.trim() || 'Manual Entry',
      },
      newStatus
    );
    setNewValue('');
    setShowLogForm(false);
  };

  const inputClass = darkMode
    ? 'w-full rounded-xl px-3 py-2 text-sm bg-black/40 border border-white/10 text-white focus:outline-none focus:border-primary-dark'
    : 'w-full rounded-xl px-3 py-2 text-sm bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-primary';

  return (
    <div
      className={`min-h-screen pb-12 ${
        darkMode ? 'bg-[#0B0E11] text-white' : 'bg-[#f9fafa] text-slate-900'
      }`}
    >
      <header
        className={`sticky top-0 z-30 px-4 py-3 flex items-center gap-4 backdrop-blur-xl border-b ${
          darkMode ? 'bg-[#0B0E11]/80 border-white/5' : 'bg-white/80 border-slate-200'
        }`}
      >
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to dashboard"
          className={`p-2 rounded-full ${darkMode ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-bold leading-tight">{metric.title}</h1>
          <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {metric.category.toUpperCase()}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowLogForm((v) => !v)}
          className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 ${
            darkMode ? 'bg-primary-dark text-black' : 'bg-primary text-white'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">
            {showLogForm ? 'close' : 'add'}
          </span>
          <span>{showLogForm ? 'Cancel' : 'Log'}</span>
        </button>
      </header>

      <main className="p-4 space-y-6">
        {showLogForm && (
          <form
            onSubmit={handleLogSubmit}
            className={`p-4 rounded-2xl border space-y-3 ${
              darkMode ? 'bg-surface-dark border-white/10' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Log New {metric.title} Reading
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                step="any"
                required
                placeholder={`Value (${metric.unit || 'number'})`}
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                className={inputClass}
              />
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Source (e.g. Lab, Home)"
                value={newSource}
                onChange={(e) => setNewSource(e.target.value)}
                className={inputClass}
              />
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as MetricStatus)}
                className={inputClass}
              >
                <option value="optimal">Optimal</option>
                <option value="normal">Normal</option>
                <option value="warning">Warning</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <button
              type="submit"
              className={`w-full py-2.5 rounded-xl text-sm font-bold ${
                darkMode ? 'bg-primary-dark text-black' : 'bg-primary text-white'
              }`}
            >
              Save Reading
            </button>
          </form>
        )}

        <div
          className={`p-6 rounded-3xl flex flex-col items-center justify-center text-center shadow-lg border relative overflow-hidden ${
            darkMode ? 'bg-surface-dark border-white/5' : 'bg-white border-slate-100'
          }`}
        >
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{ background: `radial-gradient(circle at center, ${color}, transparent 70%)` }}
          />

          <div
            className={`text-sm font-bold uppercase tracking-wider mb-2 px-3 py-1 rounded-full border ${
              metric.status === 'normal' || metric.status === 'optimal'
                ? darkMode
                  ? 'bg-green-500/10 text-green-400 border-green-500/20'
                  : 'bg-teal-50 text-teal-700 border-teal-100'
                : darkMode
                ? 'bg-red-500/10 text-red-400 border-red-500/20'
                : 'bg-red-50 text-red-600 border-red-100'
            }`}
          >
            {metric.status}
          </div>

          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-6xl font-extrabold tracking-tighter">{metric.value}</span>
            <span className={`text-xl font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {metric.unit}
            </span>
          </div>

          {metric.trend && (
            <div className="flex items-center gap-1 mt-3 font-medium text-sm">
              <span className="material-symbols-outlined text-[18px]">
                {metric.trend === 'up'
                  ? 'trending_up'
                  : metric.trend === 'down'
                  ? 'trending_down'
                  : 'trending_flat'}
              </span>
              <span>{metric.trendValue || 'Stable'} vs previous reading</span>
            </div>
          )}
        </div>

        <section>
          <h3
            className={`text-sm font-bold uppercase tracking-wider mb-4 px-1 ${
              darkMode ? 'text-slate-500' : 'text-slate-400'
            }`}
          >
            Trend Analysis
          </h3>
          <div
            className={`h-64 w-full rounded-2xl p-4 border ${
              darkMode ? 'bg-surface-dark border-white/5' : 'bg-white border-slate-100 shadow-sm'
            }`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metric.history}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? '#333' : '#eee'} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: darkMode ? '#666' : '#999', fontSize: 10 }}
                  dy={10}
                />
                <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: darkMode ? '#161B22' : '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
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

        <section>
          <h3
            className={`text-sm font-bold uppercase tracking-wider mb-4 px-1 ${
              darkMode ? 'text-slate-500' : 'text-slate-400'
            }`}
          >
            History ({metric.history.length})
          </h3>
          <div className="flex flex-col gap-3">
            {[...metric.history].reverse().map((item, index) => (
              <div
                key={`${item.date}-${item.value}-${index}`}
                className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                  darkMode
                    ? 'bg-surface-dark border-white/5'
                    : 'bg-white border-slate-100 shadow-sm'
                }`}
              >
                <div className="flex flex-col gap-1">
                  <span className={`text-sm font-bold ${darkMode ? 'text-slate-200' : 'text-slate-900'}`}>
                    {item.date}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[12px] opacity-50">description</span>
                    <span className="text-xs opacity-50 font-medium">{item.source}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-lg font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {item.value}
                  </span>
                  <span className={`text-xs ml-1 font-medium ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                    {item.unit || metric.unit}
                  </span>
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
