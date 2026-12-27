import {
  HealthBackupPayload,
  MedicalRecord,
  Metric,
  MetricCategory,
  MetricHistoryItem,
  MetricStatus,
  MetricTrend,
  RecordType,
  SortOrder,
} from '../types';

export const STORAGE_KEY = 'medrecord.v1.state';

const VALID_RECORD_TYPES: ReadonlySet<RecordType> = new Set([
  'lab',
  'prescription',
  'imaging',
  'vaccine',
]);

const VALID_METRIC_STATUSES: ReadonlySet<MetricStatus> = new Set([
  'normal',
  'warning',
  'critical',
  'optimal',
]);

const VALID_METRIC_CATEGORIES: ReadonlySet<MetricCategory> = new Set([
  'vitals',
  'labs',
  'body',
]);

export interface PersistedHealthState {
  records: MedicalRecord[];
  metrics: Metric[];
  darkMode: boolean;
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function normalizeMetricKey(title: string): string {
  return title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
}

export function computeTrend(
  previousValue: number | undefined,
  currentValue: number
): { trend: MetricTrend; trendValue: string } {
  if (previousValue === undefined || previousValue === 0 || !Number.isFinite(previousValue)) {
    return { trend: 'stable', trendValue: '0%' };
  }
  const pct = ((currentValue - previousValue) / Math.abs(previousValue)) * 100;
  if (Math.abs(pct) < 0.5) {
    return { trend: 'stable', trendValue: '0%' };
  }
  const sign = pct > 0 ? '+' : '';
  return {
    trend: pct > 0 ? 'up' : 'down',
    trendValue: `${sign}${pct.toFixed(1)}%`,
  };
}

export function mergeImportedMetrics(existing: Metric[], incoming: Metric[]): Metric[] {
  if (incoming.length === 0) return existing;

  const updated = existing.map((m) => ({ ...m, history: [...m.history] }));
  const indexByKey = new Map<string, number>();
  updated.forEach((m, idx) => {
    indexByKey.set(normalizeMetricKey(m.title), idx);
  });

  const additions: Metric[] = [];

  for (const inc of incoming) {
    const key = normalizeMetricKey(inc.title);
    const matchIdx = indexByKey.get(key);
    const numericVal = typeof inc.value === 'number' ? inc.value : Number.parseFloat(String(inc.value));

    if (matchIdx !== undefined) {
      const target = updated[matchIdx];
      const prevPoint = target.history[target.history.length - 1];
      const newPoints: MetricHistoryItem[] =
        inc.history.length > 0
          ? inc.history
          : Number.isFinite(numericVal)
          ? [{ date: new Date().toISOString().slice(0, 10), value: numericVal, unit: inc.unit, source: 'Import' }]
          : [];

      const mergedHistory = [...target.history, ...newPoints];
      const latestVal = newPoints.length > 0 ? newPoints[newPoints.length - 1].value : numericVal;
      const trendInfo = Number.isFinite(latestVal)
        ? computeTrend(prevPoint?.value, latestVal)
        : { trend: target.trend, trendValue: target.trendValue };

      updated[matchIdx] = {
        ...target,
        value: inc.value,
        unit: inc.unit || target.unit,
        status: inc.status,
        trend: trendInfo.trend,
        trendValue: trendInfo.trendValue,
        hasChart: mergedHistory.length > 1 || target.hasChart,
        history: mergedHistory,
      };
    } else {
      additions.push({
        ...inc,
        hasChart: inc.history.length > 1 || Boolean(inc.hasChart),
      });
    }
  }

  return [...additions, ...updated];
}

export function addMetricReading(
  metrics: Metric[],
  metricId: string,
  reading: MetricHistoryItem,
  nextStatus?: MetricStatus
): Metric[] {
  return metrics.map((metric) => {
    if (metric.id !== metricId) return metric;
    const prevPoint = metric.history[metric.history.length - 1];
    const nextHistory = [...metric.history, reading];
    const { trend, trendValue } = computeTrend(prevPoint?.value, reading.value);
    return {
      ...metric,
      value: reading.value,
      unit: reading.unit || metric.unit,
      status: nextStatus ?? metric.status,
      trend,
      trendValue,
      hasChart: nextHistory.length > 1 || metric.hasChart,
      history: nextHistory,
    };
  });
}

export function parseGeminiExtraction(
  rawText: string,
  mimeType: string,
  base64Data: string
): { record: MedicalRecord; metrics: Metric[] } {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned || '{}');
  } catch {
    throw new Error('AI returned malformed JSON. Please retry or use Manual Entry.');
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('AI returned an unexpected response structure.');
  }

  const obj = parsed as Record<string, unknown>;
  const rawType = typeof obj.type === 'string' ? obj.type.toLowerCase() : 'lab';
  const recordType: RecordType = VALID_RECORD_TYPES.has(rawType as RecordType)
    ? (rawType as RecordType)
    : 'lab';

  const dateStr =
    typeof obj.date === 'string' && obj.date.trim().length > 0
      ? obj.date.trim()
      : new Date().toISOString().slice(0, 10);

  const rawMetrics = Array.isArray(obj.metrics) ? obj.metrics : [];
  const extractedMetrics: Metric[] = [];

  for (const item of rawMetrics) {
    if (typeof item !== 'object' || item === null) continue;
    const m = item as Record<string, unknown>;
    const title = typeof m.title === 'string' ? m.title.trim() : '';
    const numVal = typeof m.value === 'number' ? m.value : Number(m.value);
    if (!title || !Number.isFinite(numVal)) continue;

    const rawStatus = typeof m.status === 'string' ? m.status.toLowerCase() : 'normal';
    const status: MetricStatus = VALID_METRIC_STATUSES.has(rawStatus as MetricStatus)
      ? (rawStatus as MetricStatus)
      : 'normal';

    const rawCategory = typeof m.category === 'string' ? m.category.toLowerCase() : 'labs';
    const category: MetricCategory = VALID_METRIC_CATEGORIES.has(rawCategory as MetricCategory)
      ? (rawCategory as MetricCategory)
      : 'labs';

    const unit = typeof m.unit === 'string' ? m.unit.trim() : '';

    extractedMetrics.push({
      id: generateId('metric'),
      title,
      value: numVal,
      unit,
      status,
      category,
      history: [{ date: dateStr, value: numVal, unit, source: 'AI Scan' }],
    });
  }

  const hasAbnormal = extractedMetrics.some(
    (m) => m.status === 'critical' || m.status === 'warning'
  );

  const record: MedicalRecord = {
    id: generateId('rec'),
    title:
      typeof obj.recordTitle === 'string' && obj.recordTitle.trim().length > 0
        ? obj.recordTitle.trim()
        : 'Imported Medical Document',
    facility:
      typeof obj.facility === 'string' && obj.facility.trim().length > 0
        ? obj.facility.trim()
        : 'Unknown Facility',
    date: dateStr,
    type: recordType,
    status: hasAbnormal ? 'abnormal' : 'normal',
    details:
      typeof obj.summary === 'string' && obj.summary.trim().length > 0
        ? obj.summary.trim()
        : extractedMetrics.length > 0
        ? `Extracted ${extractedMetrics.length} health metric(s) via AI scan.`
        : 'Imported document.',
    imageUrl: mimeType.startsWith('image/')
      ? `data:${mimeType};base64,${base64Data}`
      : undefined,
  };

  return { record, metrics: extractedMetrics };
}

export function filterAndSortRecords(
  records: MedicalRecord[],
  activeFilter: string,
  query: string,
  sortOrder: SortOrder = 'newest'
): MedicalRecord[] {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = records.filter((record) => {
    const matchesFilter = activeFilter === 'all' || record.type === activeFilter;
    if (!matchesFilter) return false;
    if (!normalizedQuery) return true;

    const haystack = [record.title, record.facility, record.type, record.date, record.details ?? '']
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  return [...filtered].sort((a, b) => {
    const tA = Date.parse(a.date);
    const tB = Date.parse(b.date);
    const cmp =
      Number.isFinite(tA) && Number.isFinite(tB)
        ? tA - tB
        : a.date.localeCompare(b.date);
    return sortOrder === 'newest' ? -cmp : cmp;
  });
}

export function countAttentionMetrics(metrics: Metric[]): number {
  return metrics.filter((m) => m.status === 'critical' || m.status === 'warning').length;
}

const STATUS_PRIORITY: Record<MetricStatus, number> = {
  critical: 0,
  warning: 1,
  normal: 2,
  optimal: 3,
};

export function sortMetricsForDashboard(
  metrics: Metric[],
  prioritizeAttention: boolean
): Metric[] {
  if (!prioritizeAttention) return metrics;
  return [...metrics].sort((a, b) => STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status]);
}

export function createHealthBackup(
  records: MedicalRecord[],
  metrics: Metric[]
): HealthBackupPayload {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    records,
    metrics,
  };
}

export function parseHealthBackup(rawJson: string): {
  records: MedicalRecord[];
  metrics: Metric[];
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Backup file is not valid JSON.');
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Invalid backup payload.');
  }

  const obj = parsed as Record<string, unknown>;
  if (!Array.isArray(obj.records) || !Array.isArray(obj.metrics)) {
    throw new Error('Backup file must contain "records" and "metrics" arrays.');
  }

  return {
    records: obj.records as MedicalRecord[],
    metrics: obj.metrics as Metric[],
  };
}

export function estimateStorageBytes(records: MedicalRecord[], metrics: Metric[]): number {
  const serialized = JSON.stringify({ records, metrics });
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(serialized).length;
  }
  return serialized.length * 2;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function loadPersistedState(fallback: PersistedHealthState): PersistedHealthState {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedHealthState>;
    if (!Array.isArray(parsed.records) || !Array.isArray(parsed.metrics)) {
      return fallback;
    }
    return {
      records: parsed.records,
      metrics: parsed.metrics,
      darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : fallback.darkMode,
    };
  } catch {
    return fallback;
  }
}

export function savePersistedState(state: PersistedHealthState): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedState(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted environments
  }
}
