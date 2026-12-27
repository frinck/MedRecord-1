import { describe, expect, it } from 'vitest';
import { SEED_METRICS, SEED_RECORDS } from '../data/seedData';
import {
  addMetricReading,
  computeTrend,
  countAttentionMetrics,
  createHealthBackup,
  estimateStorageBytes,
  filterAndSortRecords,
  formatBytes,
  mergeImportedMetrics,
  parseGeminiExtraction,
  parseHealthBackup,
  sortMetricsForDashboard,
} from './healthData';
import { Metric } from '../types';

describe('healthData utilities', () => {
  it('computes percentage trends accurately', () => {
    expect(computeTrend(100, 110)).toEqual({ trend: 'up', trendValue: '+10.0%' });
    expect(computeTrend(100, 95)).toEqual({ trend: 'down', trendValue: '-5.0%' });
    expect(computeTrend(100, 100.2)).toEqual({ trend: 'stable', trendValue: '0%' });
    expect(computeTrend(undefined, 80)).toEqual({ trend: 'stable', trendValue: '0%' });
  });

  it('merges imported metrics into existing history instead of duplicating cards', () => {
    const incoming: Metric[] = [
      {
        id: 'imp-1',
        title: 'ldl',
        value: 144,
        unit: 'mg/dL',
        status: 'warning',
        category: 'labs',
        history: [{ date: '2026-11-01', value: 144, unit: 'mg/dL', source: 'AI Scan' }],
      },
      {
        id: 'imp-2',
        title: 'Vitamin D',
        value: 42,
        unit: 'ng/mL',
        status: 'optimal',
        category: 'labs',
        history: [{ date: '2026-11-01', value: 42, unit: 'ng/mL', source: 'AI Scan' }],
      },
    ];

    const merged = mergeImportedMetrics(SEED_METRICS, incoming);
    expect(merged.length).toBe(SEED_METRICS.length + 1);

    const ldl = merged.find((m) => m.id === 'ldl');
    expect(ldl).toBeDefined();
    expect(ldl?.value).toBe(144);
    expect(ldl?.status).toBe('warning');
    expect(ldl?.trend).toBe('down');
    expect(ldl?.trendValue).toBe('-10.0%');
    expect(ldl?.history.length).toBe(4);

    const vitD = merged.find((m) => m.title === 'Vitamin D');
    expect(vitD?.value).toBe(42);
  });

  it('appends manual readings and updates trend', () => {
    const updated = addMetricReading(
      SEED_METRICS,
      'glucose',
      { date: '2026-11-02', value: 105, unit: 'mg/dL', source: 'Manual Entry' },
      'warning'
    );
    const glucose = updated.find((m) => m.id === 'glucose');
    expect(glucose?.value).toBe(105);
    expect(glucose?.status).toBe('warning');
    expect(glucose?.trend).toBe('up');
    expect(glucose?.history.at(-1)?.source).toBe('Manual Entry');
  });

  it('validates and parses Gemini JSON extraction responses safely', () => {
    const raw = JSON.stringify({
      recordTitle: 'Metabolic Panel',
      facility: 'LabCorp',
      date: '2026-11-05',
      type: 'lab',
      summary: 'Fasting metabolic results.',
      metrics: [
        { title: 'Glucose', value: 108, unit: 'mg/dL', status: 'warning', category: 'labs' },
        { title: '', value: 'bad', unit: '', status: 'unknown', category: 'invalid' },
      ],
    });

    const parsed = parseGeminiExtraction(raw, 'image/png', 'AAAA');
    expect(parsed.record.title).toBe('Metabolic Panel');
    expect(parsed.record.status).toBe('abnormal');
    expect(parsed.record.imageUrl).toBe('data:image/png;base64,AAAA');
    expect(parsed.metrics).toHaveLength(1);
    expect(parsed.metrics[0].title).toBe('Glucose');
  });

  it('throws a clear error on malformed Gemini JSON', () => {
    expect(() => parseGeminiExtraction('not-json', 'application/pdf', '')).toThrow(
      /malformed JSON/i
    );
  });

  it('filters and sorts medical records by type, query, and date', () => {
    const labOnly = filterAndSortRecords(SEED_RECORDS, 'lab', '', 'oldest');
    expect(labOnly.map((r) => r.id)).toEqual(['rec-2', 'rec-1']);

    const searchHit = filterAndSortRecords(SEED_RECORDS, 'all', 'lumbar', 'newest');
    expect(searchHit).toHaveLength(1);
    expect(searchHit[0].title).toBe('MRI Lumbar Spine');
  });

  it('counts and prioritizes attention metrics', () => {
    expect(countAttentionMetrics(SEED_METRICS)).toBe(2);
    const sorted = sortMetricsForDashboard(SEED_METRICS, true);
    expect(sorted[0].status).toBe('critical');
    expect(sorted[1].status).toBe('warning');
  });

  it('round-trips JSON backups and estimates storage size', () => {
    const payload = createHealthBackup(SEED_RECORDS, SEED_METRICS);
    const serialized = JSON.stringify(payload);
    const restored = parseHealthBackup(serialized);

    expect(restored.records).toHaveLength(SEED_RECORDS.length);
    expect(restored.metrics).toHaveLength(SEED_METRICS.length);

    const bytes = estimateStorageBytes(SEED_RECORDS, SEED_METRICS);
    expect(bytes).toBeGreaterThan(500);
    expect(formatBytes(bytes)).toMatch(/KB|B/);
  });
});
