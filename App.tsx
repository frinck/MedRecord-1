import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ImportQueue from './components/ImportQueue';
import Profile from './components/Profile';
import RecordsList from './components/RecordsList';
import BottomNav from './components/BottomNav';
import MetricDetails from './components/MetricDetails';
import { Screen, MedicalRecord, Metric } from './types';

// Mock Data
const MOCK_RECORDS: MedicalRecord[] = [
  { id: '1', title: 'Annual Physical Report', facility: 'Dr. Smith - General Practice', date: 'Oct 12', type: 'lab', imageUrl: '' },
  { id: '2', title: 'Lipid Panel', facility: 'Quest Diagnostics', date: 'Sep 28', type: 'lab', imageUrl: '', status: 'abnormal' },
  { id: '3', title: 'MRI Lumbar Spine', facility: 'Mercy Hospital', date: 'Aug 15', type: 'imaging', imageUrl: 'https://picsum.photos/200/200?grayscale' },
  { id: '4', title: 'Vaccination Record', facility: 'Walgreens Pharmacy', date: 'Jul 02', type: 'vaccine', imageUrl: '' },
  { id: '5', title: 'Amoxicillin Rx', facility: 'CVS MinuteClinic', date: 'Jun 10', type: 'prescription', imageUrl: '' },
];

const MOCK_METRICS: Metric[] = [
    {
      id: 'hr', title: 'Heart Rate', value: 72, unit: 'BPM', status: 'normal', category: 'vitals', hasChart: true,
      history: [{ date: '10:30 AM', value: 72, unit: 'BPM', source: 'Apple Health' }]
    },
    {
      id: 'bp', title: 'Blood Pressure', value: '118/78', unit: 'mmHg', status: 'optimal', category: 'vitals', hasChart: true,
      history: [{ date: 'Yesterday', value: 118, unit: 'mmHg', source: 'Home Monitor' }]
    },
    {
      id: 'spo2', title: 'SpO2', value: 98, unit: '%', status: 'normal', category: 'vitals', hasChart: false,
      history: [{ date: '10:30 AM', value: 98, unit: '%', source: 'Apple Health' }]
    },
    {
      id: 'glucose', title: 'Glucose', value: 95, unit: 'mg/dL', status: 'normal', category: 'labs', trend: 'stable',
      history: [{ date: 'Oct 12', value: 95, unit: 'mg/dL', source: 'Quest' }]
    },
    {
      id: 'ldl', title: 'LDL', value: 160, unit: 'mg/dL', status: 'critical', category: 'labs', trend: 'up', trendValue: '+5%',
      history: [{ date: 'Oct 12', value: 160, unit: 'mg/dL', source: 'Quest' }]
    },
    {
      id: 'hba1c', title: 'HbA1c', value: 5.7, unit: '%', status: 'warning', category: 'labs', trend: 'down', trendValue: '-0.2%',
      history: [{ date: 'Oct 12', value: 5.7, unit: '%', source: 'Quest' }]
    },
    {
      id: 'weight', title: 'Weight', value: 174, unit: 'lbs', status: 'normal', trend: 'down', trendValue: '-1.2', category: 'body',
      history: [{ date: 'Today', value: 174, unit: 'lbs', source: 'Smart Scale' }]
    },
    {
      id: 'bmi', title: 'BMI', value: 22.4, unit: '', status: 'optimal', category: 'body',
      history: [{ date: 'Today', value: 22.4, unit: '', source: 'Calculated' }]
    }
  ];

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.DASHBOARD);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [records, setRecords] = useState<MedicalRecord[]>(MOCK_RECORDS);
  const [metrics, setMetrics] = useState<Metric[]>(MOCK_METRICS); 
  const [selectedMetric, setSelectedMetric] = useState<Metric | null>(null);

  const handleImportComplete = (data: { record: MedicalRecord, metrics: Metric[] }) => {
    setRecords([data.record, ...records]);
    if (data.metrics.length > 0) {
        setMetrics(prev => [...data.metrics, ...prev]);
    }
    setCurrentScreen(Screen.DASHBOARD);
  };

  const handleMetricClick = (metric: Metric) => {
    setSelectedMetric(metric);
    setCurrentScreen(Screen.METRIC_DETAILS);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.IMPORT:
        return (
          <ImportQueue 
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
          />
        );
      case Screen.RECORDS:
        return (
          <RecordsList 
            records={records}
            darkMode={darkMode}
          />
        );
      case Screen.METRIC_DETAILS:
        return selectedMetric ? (
          <MetricDetails 
            metric={selectedMetric}
            darkMode={darkMode}
            onBack={() => setCurrentScreen(Screen.DASHBOARD)}
          />
        ) : (
          <Dashboard 
            darkMode={darkMode} 
            setDarkMode={setDarkMode}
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
            setDarkMode={setDarkMode}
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
          darkMode={darkMode}
        />
      )}
    </Layout>
  );
};

export default App;