import React, { useEffect, useMemo, useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ImportQueue from './components/ImportQueue';
import Profile from './components/Profile';
import RecordsList from './components/RecordsList';
import BottomNav from './components/BottomNav';
import MetricDetails from './components/MetricDetails';
import { SEED_METRICS, SEED_RECORDS } from './data/seedData';
import { MedicalRecord, Metric, MetricHistoryItem, MetricStatus, Screen } from './types';
import {
  addMetricReading,
  clearPersistedState,
  countAttentionMetrics,
  createHealthBackup,
  estimateStorageBytes,
  loadPersistedState,
  mergeImportedMetrics,
  parseHealthBackup,
  savePersistedState,
} from './utils/healthData';

const App: React.FC = () => {
  const initialState = useMemo(
    () =>
      loadPersistedState({
        records: SEED_RECORDS,
        metrics: SEED_METRICS,
        darkMode: false,
      }),
    []
  );

  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.DASHBOARD);
  const [darkMode, setDarkMode] = useState<boolean>(initialState.darkMode);
  const [records, setRecords] = useState<MedicalRecord[]>(initialState.records);
  const [metrics, setMetrics] = useState<Metric[]>(initialState.metrics);
  const [selectedMetricId, setSelectedMetricId] = useState<string | null>(null);
  const [focusSearchToken, setFocusSearchToken] = useState<number>(0);

  useEffect(() => {
    savePersistedState({ records, metrics, darkMode });
  }, [records, metrics, darkMode]);

  const selectedMetric = useMemo(
    () => metrics.find((m) => m.id === selectedMetricId) ?? null,
    [metrics, selectedMetricId]
  );

  const attentionCount = useMemo(() => countAttentionMetrics(metrics), [metrics]);
  const storageBytes = useMemo(() => estimateStorageBytes(records, metrics), [records, metrics]);

  const handleImportComplete = (data: { record: MedicalRecord; metrics: Metric[] }) => {
    setRecords((prev) => [data.record, ...prev]);
    if (data.metrics.length > 0) {
      setMetrics((prev) => mergeImportedMetrics(prev, data.metrics));
    }
    setCurrentScreen(Screen.DASHBOARD);
  };

  const handleMetricClick = (metric: Metric) => {
    setSelectedMetricId(metric.id);
    setCurrentScreen(Screen.METRIC_DETAILS);
  };

  const handleAddReading = (
    metricId: string,
    reading: MetricHistoryItem,
    nextStatus?: MetricStatus
  ) => {
    setMetrics((prev) => addMetricReading(prev, metricId, reading, nextStatus));
  };

  const handleDeleteRecord = (recordId: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== recordId));
  };

  const handleExportBackup = () => {
    const payload = createHealthBackup(records, metrics);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `medrecord-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (rawJson: string): { ok: boolean; message: string } => {
    try {
      const restored = parseHealthBackup(rawJson);
      setRecords(restored.records);
      setMetrics(restored.metrics);
      return {
        ok: true,
        message: `Restored ${restored.records.length} record(s) and ${restored.metrics.length} metric(s).`,
      };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Failed to import backup.',
      };
    }
  };

  const handleResetDemoData = () => {
    clearPersistedState();
    setRecords(SEED_RECORDS);
    setMetrics(SEED_METRICS);
    setSelectedMetricId(null);
  };

  const handleSearchShortcut = () => {
    setCurrentScreen(Screen.RECORDS);
    setFocusSearchToken((n) => n + 1);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.IMPORT:
        return (
          <ImportQueue
            darkMode={darkMode}
            onBack={() => setCurrentScreen(Screen.DASHBOARD)}
            onComplete={handleImportComplete}
          />
        );
      case Screen.PROFILE:
        return (
          <Profile
            onBack={() => setCurrentScreen(Screen.DASHBOARD)}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
            recordCount={records.length}
            metricCount={metrics.length}
            storageBytes={storageBytes}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onResetData={handleResetDemoData}
          />
        );
      case Screen.RECORDS:
        return (
          <RecordsList
            records={records}
            darkMode={darkMode}
            focusSearchToken={focusSearchToken}
            onDeleteRecord={handleDeleteRecord}
            onNavigateImport={() => setCurrentScreen(Screen.IMPORT)}
          />
        );
      case Screen.METRIC_DETAILS:
        return selectedMetric ? (
          <MetricDetails
            metric={selectedMetric}
            darkMode={darkMode}
            onBack={() => setCurrentScreen(Screen.DASHBOARD)}
            onAddReading={handleAddReading}
          />
        ) : (
          <Dashboard
            darkMode={darkMode}
            records={records}
            metrics={metrics}
            onMetricClick={handleMetricClick}
            onNavigate={setCurrentScreen}
          />
        );
      case Screen.DASHBOARD:
      default:
        return (
          <Dashboard
            darkMode={darkMode}
            records={records}
            metrics={metrics}
            onMetricClick={handleMetricClick}
            onNavigate={setCurrentScreen}
          />
        );
    }
  };

  return (
    <Layout darkMode={darkMode}>
      {renderScreen()}

      {currentScreen !== Screen.IMPORT && currentScreen !== Screen.METRIC_DETAILS && (
        <BottomNav
          currentScreen={currentScreen}
          onNavigate={setCurrentScreen}
          onSearchClick={handleSearchShortcut}
          attentionCount={attentionCount}
          darkMode={darkMode}
        />
      )}
    </Layout>
  );
};

export default App;
