import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import {
  ImportItem,
  MedicalRecord,
  Metric,
  MetricCategory,
  MetricStatus,
  RecordType,
} from '../types';
import { generateId, parseGeminiExtraction } from '../utils/healthData';

interface ImportQueueProps {
  darkMode: boolean;
  onBack: () => void;
  onComplete: (data: { record: MedicalRecord; metrics: Metric[] }) => void;
}

const DEFAULT_MODEL =
  (import.meta.env.VITE_GEMINI_MODEL as string | undefined) || 'gemini-2.5-flash';

const ImportQueue: React.FC<ImportQueueProps> = ({ darkMode, onBack, onComplete }) => {
  const [mode, setMode] = useState<'scan' | 'manual'>('scan');
  const [items, setItems] = useState<ImportItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [analyzedData, setAnalyzedData] = useState<{
    record: MedicalRecord;
    metrics: Metric[];
  } | null>(null);

  // Manual entry fields (offline-friendly fallback)
  const [manualTitle, setManualTitle] = useState('');
  const [manualFacility, setManualFacility] = useState('');
  const [manualDate, setManualDate] = useState(new Date().toISOString().slice(0, 10));
  const [manualType, setManualType] = useState<RecordType>('lab');
  const [manualDetails, setManualDetails] = useState('');
  const [manualMetricTitle, setManualMetricTitle] = useState('');
  const [manualMetricValue, setManualMetricValue] = useState('');
  const [manualMetricUnit, setManualMetricUnit] = useState('');
  const [manualMetricCategory, setManualMetricCategory] = useState<MetricCategory>('labs');
  const [manualMetricStatus, setManualMetricStatus] = useState<MetricStatus>('normal');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current = [];
    };
  }, []);

  const analyzeFileWithGemini = async (base64Data: string, mimeType: string) => {
    const apiKey = process.env.API_KEY?.trim();
    if (!apiKey) {
      setErrorMessage(
        'GEMINI_API_KEY is not configured. Add it to .env.local to use AI scanning, or switch to Manual Entry.'
      );
      setItems((prev) => prev.map((item) => ({ ...item, status: 'error' })));
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(null);
    try {
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `
        Analyze this medical document.
        1. Identify the Document Title (e.g., "Comprehensive Metabolic Panel").
        2. Identify the Facility or Doctor Name.
        3. Identify the Date in YYYY-MM-DD format if visible.
        4. Classify the type as one of: lab, prescription, imaging, vaccine.
        5. Provide a concise one-sentence summary of key clinical findings.
        6. Extract numerical medical metrics (Labs, Vitals, or Body measurements) with title, value, unit, status (normal, warning, critical, optimal), and category (vitals, labs, body).
      `;

      const response = await ai.models.generateContent({
        model: DEFAULT_MODEL,
        contents: {
          parts: [
            { inlineData: { mimeType, data: base64Data } },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recordTitle: { type: Type.STRING },
              facility: { type: Type.STRING },
              date: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['lab', 'prescription', 'imaging', 'vaccine'] },
              summary: { type: Type.STRING },
              metrics: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    value: { type: Type.NUMBER },
                    unit: { type: Type.STRING },
                    status: {
                      type: Type.STRING,
                      enum: ['normal', 'warning', 'critical', 'optimal'],
                    },
                    category: { type: Type.STRING, enum: ['vitals', 'labs', 'body'] },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = parseGeminiExtraction(response.text || '{}', mimeType, base64Data);
      setAnalyzedData(parsed);

      setItems((prev) =>
        prev.map((item) => ({
          ...item,
          status: 'ready',
          detectedType: parsed.record.type,
          confidence: 'high',
        }))
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to analyze document. Please retry or switch to Manual Entry.';
      setErrorMessage(message);
      setItems((prev) => prev.map((item) => ({ ...item, status: 'error' })));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const processSelectedFile = (file: File) => {
    setErrorMessage(null);
    setAnalyzedData(null);

    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    const objectUrl = URL.createObjectURL(file);
    previewUrlsRef.current = [objectUrl];

    const newItem: ImportItem = {
      id: generateId('imp'),
      filename: file.name,
      size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
      type: file.type.includes('pdf') ? 'pdf' : 'image',
      status: 'processing',
      confidence: 'medium',
      previewUrl: objectUrl,
    };
    setItems([newItem]);

    const reader = new FileReader();
    reader.onerror = () => {
      setErrorMessage('Could not read the selected file.');
      setItems((prev) => prev.map((item) => ({ ...item, status: 'error' })));
    };
    reader.onloadend = () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      const base64String = raw.includes(',') ? raw.split(',')[1] : '';
      if (!base64String) {
        setErrorMessage('Selected file appears to be empty.');
        return;
      }
      void analyzeFileWithGemini(base64String, file.type || 'image/png');
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
    event.target.value = '';
  };

  const handleManualSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    const title = manualTitle.trim();
    if (!title) {
      setErrorMessage('Please enter a record title.');
      return;
    }

    const metricsOut: Metric[] = [];
    if (manualMetricTitle.trim() && manualMetricValue.trim()) {
      const parsedVal = Number.parseFloat(manualMetricValue);
      if (!Number.isFinite(parsedVal)) {
        setErrorMessage('Metric value must be a valid number.');
        return;
      }
      const unit = manualMetricUnit.trim();
      metricsOut.push({
        id: generateId('metric'),
        title: manualMetricTitle.trim(),
        value: parsedVal,
        unit,
        status: manualMetricStatus,
        category: manualMetricCategory,
        history: [{ date: manualDate, value: parsedVal, unit, source: manualFacility.trim() || 'Manual Entry' }],
      });
    }

    const record: MedicalRecord = {
      id: generateId('rec'),
      title,
      facility: manualFacility.trim() || 'Self-Logged',
      date: manualDate,
      type: manualType,
      status: metricsOut.some((m) => m.status === 'critical' || m.status === 'warning')
        ? 'abnormal'
        : 'normal',
      details: manualDetails.trim() || undefined,
    };

    onComplete({ record, metrics: metricsOut });
  };

  const surfaceBg = darkMode ? 'bg-[#0B0E11] text-white' : 'bg-[#F2F2F7] text-slate-900';
  const cardBg = darkMode ? 'bg-surface-dark border-white/10' : 'bg-white border-slate-200';
  const inputClass = darkMode
    ? 'w-full rounded-xl px-3 py-2.5 text-sm bg-black/40 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-primary-dark'
    : 'w-full rounded-xl px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-primary';

  return (
    <div className={`fixed inset-0 h-[100dvh] max-w-md mx-auto w-full z-50 flex flex-col ${surfaceBg}`}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        className="hidden"
        accept="image/*,application/pdf"
      />

      <div className={`px-6 pt-10 pb-4 flex items-center justify-between border-b shrink-0 ${cardBg}`}>
        <h2 className="text-2xl font-extrabold tracking-tight">Add Record</h2>
        <button
          type="button"
          onClick={onBack}
          aria-label="Close import view"
          className={`p-2 rounded-full ${darkMode ? 'bg-white/10 text-slate-200' : 'bg-slate-100 text-slate-600'}`}
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="px-6 pt-4">
        <div className={`grid grid-cols-2 p-1 rounded-2xl border ${cardBg}`}>
          <button
            type="button"
            onClick={() => {
              setMode('scan');
              setErrorMessage(null);
            }}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              mode === 'scan'
                ? darkMode
                  ? 'bg-primary-dark text-black'
                  : 'bg-primary text-white'
                : 'text-slate-400'
            }`}
          >
            AI Document Scan
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('manual');
              setErrorMessage(null);
            }}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              mode === 'manual'
                ? darkMode
                  ? 'bg-primary-dark text-black'
                  : 'bg-primary text-white'
                : 'text-slate-400'
            }`}
          >
            Manual Entry (Offline)
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="mx-6 mt-4 p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-medium flex items-start gap-2">
          <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {mode === 'scan' ? (
        <>
          <main className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) processSelectedFile(dropped);
              }}
              className="border-2 border-dashed border-primary/30 bg-primary/5 rounded-3xl p-8 flex flex-col items-center justify-center text-center gap-4 transition-all hover:bg-primary/10 hover:border-primary/50 cursor-pointer active:scale-[0.98]"
            >
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-md text-primary">
                <span className="material-symbols-outlined text-3xl">upload_file</span>
              </div>
              <div>
                <p className="text-lg font-bold">Scan or Upload</p>
                <p className="text-sm text-slate-500 max-w-[220px] mx-auto">
                  Drop or choose a PDF, JPG, or PNG lab report
                </p>
              </div>
            </button>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3 px-1">
                Processing Queue
              </h3>
              <div className="flex flex-col gap-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 rounded-2xl shadow-sm border flex items-center gap-4 ${cardBg}`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                      {item.type === 'image' ? (
                        <img src={item.previewUrl} alt={item.filename} className="w-full h-full object-cover" />
                      ) : (
                        <span className="material-symbols-outlined text-red-500">picture_as_pdf</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold truncate">{item.filename}</p>
                      {isAnalyzing && item.status === 'processing' ? (
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                          <p className="text-xs font-medium text-primary">AI Analyzing ({DEFAULT_MODEL})...</p>
                        </div>
                      ) : item.status === 'error' ? (
                        <p className="text-xs font-medium text-red-500 mt-1">Analysis failed — try Manual Entry</p>
                      ) : (
                        <div className="flex flex-col mt-0.5">
                          <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-green-500" />
                            <p className="text-xs font-medium text-slate-500">Ready</p>
                          </div>
                          {analyzedData && (
                            <p className="text-[11px] text-slate-400 mt-1">
                              Found {analyzedData.metrics.length} metric(s) • {analyzedData.record.title}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {items.length === 0 && (
                  <div className="text-center py-8 opacity-50">
                    <p className="text-sm font-medium">Queue is empty</p>
                  </div>
                )}
              </div>
            </div>
          </main>

          <div className={`p-6 border-t shrink-0 pb-10 ${cardBg}`}>
            <button
              type="button"
              onClick={() => analyzedData && onComplete(analyzedData)}
              disabled={!analyzedData || isAnalyzing}
              className={`w-full h-14 rounded-2xl font-bold text-lg shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 ${
                !analyzedData || isAnalyzing
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                  : darkMode
                  ? 'bg-primary-dark text-black shadow-neon'
                  : 'bg-primary text-white shadow-primary/30'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">check_circle</span>
                  <span>Save Extracted Record</span>
                </>
              )}
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={handleManualSubmit} className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 p-6 overflow-y-auto space-y-4">
            <div className={`p-4 rounded-2xl border space-y-3 ${cardBg}`}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Record Details</h3>
              <input
                type="text"
                placeholder="Title (e.g. Lipid Panel)"
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                required
                className={inputClass}
              />
              <input
                type="text"
                placeholder="Facility / Clinic (e.g. Quest Diagnostics)"
                value={manualFacility}
                onChange={(e) => setManualFacility(e.target.value)}
                className={inputClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={manualDate}
                  onChange={(e) => setManualDate(e.target.value)}
                  className={inputClass}
                />
                <select
                  value={manualType}
                  onChange={(e) => setManualType(e.target.value as RecordType)}
                  className={inputClass}
                >
                  <option value="lab">Lab Report</option>
                  <option value="prescription">Prescription</option>
                  <option value="imaging">Imaging</option>
                  <option value="vaccine">Vaccine</option>
                </select>
              </div>
              <textarea
                rows={2}
                placeholder="Notes or summary (optional)"
                value={manualDetails}
                onChange={(e) => setManualDetails(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className={`p-4 rounded-2xl border space-y-3 ${cardBg}`}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Optional Health Metric
              </h3>
              <input
                type="text"
                placeholder="Metric Name (e.g. LDL, Glucose, Weight)"
                value={manualMetricTitle}
                onChange={(e) => setManualMetricTitle(e.target.value)}
                className={inputClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="any"
                  placeholder="Numeric Value"
                  value={manualMetricValue}
                  onChange={(e) => setManualMetricValue(e.target.value)}
                  className={inputClass}
                />
                <input
                  type="text"
                  placeholder="Unit (e.g. mg/dL)"
                  value={manualMetricUnit}
                  onChange={(e) => setManualMetricUnit(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={manualMetricCategory}
                  onChange={(e) => setManualMetricCategory(e.target.value as MetricCategory)}
                  className={inputClass}
                >
                  <option value="labs">Labs</option>
                  <option value="vitals">Vitals</option>
                  <option value="body">Body</option>
                </select>
                <select
                  value={manualMetricStatus}
                  onChange={(e) => setManualMetricStatus(e.target.value as MetricStatus)}
                  className={inputClass}
                >
                  <option value="optimal">Optimal</option>
                  <option value="normal">Normal</option>
                  <option value="warning">Warning</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>
          </main>

          <div className={`p-6 border-t shrink-0 pb-10 ${cardBg}`}>
            <button
              type="submit"
              className={`w-full h-14 rounded-2xl font-bold text-lg shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 ${
                darkMode
                  ? 'bg-primary-dark text-black shadow-neon'
                  : 'bg-primary text-white shadow-primary/30'
              }`}
            >
              <span className="material-symbols-outlined">save</span>
              <span>Save Record</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ImportQueue;
