export enum Screen {
  DASHBOARD = 'dashboard',
  RECORDS = 'records',
  IMPORT = 'import',
  PROFILE = 'profile',
  METRIC_DETAILS = 'metric_details',
}

export type RecordType = 'lab' | 'prescription' | 'imaging' | 'vaccine';
export type RecordStatus = 'normal' | 'abnormal' | 'pending';
export type MetricStatus = 'normal' | 'warning' | 'critical' | 'optimal';
export type MetricCategory = 'vitals' | 'labs' | 'body';
export type MetricTrend = 'up' | 'down' | 'stable';
export type SortOrder = 'newest' | 'oldest';

export interface MedicalRecord {
  id: string;
  title: string;
  facility: string;
  date: string;
  type: RecordType;
  status?: RecordStatus;
  imageUrl?: string;
  details?: string;
}

export interface ImportItem {
  id: string;
  filename: string;
  size: string;
  type: 'pdf' | 'image';
  detectedType?: string;
  confidence: 'high' | 'medium' | 'low';
  previewUrl: string;
  status: 'processing' | 'ready' | 'needs_review' | 'error';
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
  status: MetricStatus;
  trend?: MetricTrend;
  trendValue?: string;
  category: MetricCategory;
  history: MetricHistoryItem[];
  hasChart?: boolean;
}

export interface HealthBackupPayload {
  schemaVersion: number;
  exportedAt: string;
  records: MedicalRecord[];
  metrics: Metric[];
}
