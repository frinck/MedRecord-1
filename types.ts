export enum Screen {
  DASHBOARD = 'dashboard',
  RECORDS = 'records',
  IMPORT = 'import',
  PROFILE = 'profile',
  METRIC_DETAILS = 'metric_details'
}

export interface MedicalRecord {
  id: string;
  title: string;
  facility: string;
  date: string;
  type: 'lab' | 'prescription' | 'imaging' | 'vaccine';
  status?: 'normal' | 'abnormal' | 'pending';
  imageUrl?: string;
  details?: string;
}

export interface ImportItem {
  id: string;
  filename: string;
  size: string;
  type: 'pdf' | 'image';
  detectedType?: 'Lab Report' | 'Prescription' | 'Invoice';
  confidence: 'high' | 'medium' | 'low';
  previewUrl: string;
  status: 'processing' | 'ready' | 'needs_review';
}

export interface MetricHistoryItem {
  date: string;
  value: number;
  unit: string;
  source: string;
}

export interface Metric {
  id: string;
  title: string;
  subtitle?: string;
  value: string | number;
  unit: string;
  status: 'normal' | 'warning' | 'critical' | 'optimal';
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  category: 'vitals' | 'labs' | 'body';
  history: MetricHistoryItem[];
  hasChart?: boolean;
}

export interface VitalData {
  value: number;
  unit: string;
  status: 'normal' | 'high' | 'low';
  trend?: number; // Change from last reading
  history: { value: number; date: string }[];
}