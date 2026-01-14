import React, { useState, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { ImportItem, MedicalRecord, Metric } from '../types';

interface ImportQueueProps {
  onBack: () => void;
  onComplete: (data: { record: MedicalRecord, metrics: Metric[] }) => void;
}

const ImportQueue: React.FC<ImportQueueProps> = ({ onBack, onComplete }) => {
  const [items, setItems] = useState<ImportItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzedData, setAnalyzedData] = useState<{ record: MedicalRecord, metrics: Metric[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- GEMINI API INTEGRATION ---
  const analyzeFileWithGemini = async (base64Data: string, mimeType: string) => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `
        Analyze this medical document image. 
        1. Identify the Document Title (e.g., "Comprehensive Metabolic Panel").
        2. Identify the Facility/Doctor Name.
        3. Identify the Date (format MMM DD).
        4. Classify the type (lab, prescription, imaging, vaccine).
        5. EXTRACT any numerical medical metrics (Labs or Vitals) found. 
           For each metric, extract: Name, Value, Unit, and Status (normal, warning, critical).
           Map the status based on reference ranges if visible.
           Categorize as 'vitals', 'labs', or 'body'.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-latest',
        contents: {
          parts: [
            { inlineData: { mimeType: mimeType, data: base64Data } },
            { text: prompt }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recordTitle: { type: Type.STRING },
              facility: { type: Type.STRING },
              date: { type: Type.STRING },
              type: { type: Type.STRING, enum: ["lab", "prescription", "imaging", "vaccine"] },
              metrics: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    value: { type: Type.NUMBER },
                    unit: { type: Type.STRING },
                    status: { type: Type.STRING, enum: ["normal", "warning", "critical", "optimal"] },
                    category: { type: Type.STRING, enum: ["vitals", "labs", "body"] }
                  }
                }
              }
            }
          }
        }
      });

      const result = JSON.parse(response.text || "{}");
      
      // Transform into App Types
      const newRecord: MedicalRecord = {
        id: Math.random().toString(36).substr(2, 9),
        title: result.recordTitle || "Imported Document",
        facility: result.facility || "Unknown Source",
        date: result.date || "Today",
        type: result.type || "lab",
        status: result.metrics?.some((m: any) => m.status === 'critical' || m.status === 'warning') ? 'abnormal' : 'normal',
        imageUrl: `data:${mimeType};base64,${base64Data}` // Store preview
      };

      const newMetrics: Metric[] = (result.metrics || []).map((m: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        title: m.title,
        value: m.value,
        unit: m.unit,
        status: m.status,
        category: m.category,
        history: [{ date: 'Today', value: m.value, unit: m.unit, source: 'Scan' }]
      }));

      setAnalyzedData({ record: newRecord, metrics: newMetrics });

      // Update Queue UI
      setItems(prev => prev.map(item => ({
        ...item,
        status: 'ready',
        detectedType: result.type,
        confidence: 'high'
      })));

    } catch (error) {
      console.error("Gemini Error:", error);
      alert("Failed to analyze document. Please try again.");
      setItems(prev => []);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Add to UI Queue immediately
    const newItem: ImportItem = {
      id: Math.random().toString(),
      filename: file.name,
      size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
      type: file.type.includes('pdf') ? 'pdf' : 'image',
      status: 'processing',
      confidence: 'medium',
      previewUrl: URL.createObjectURL(file)
    };
    setItems([newItem]);

    // Convert to Base64 and Process
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1]; // Remove data url prefix
      analyzeFileWithGemini(base64String, file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleSave = () => {
    if (analyzedData) {
      onComplete(analyzedData);
    }
  };

  return (
    // Fixed layout: h-[100dvh] ensures it fits mobile viewports without address bar issues
    <div className="fixed inset-0 h-[100dvh] w-screen z-50 bg-[#F2F2F7] flex flex-col animate-in slide-in-from-bottom-10 duration-300">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileSelect} 
        className="hidden" 
        accept="image/*,application/pdf"
      />

      {/* Header */}
      <div className="bg-white px-6 pt-12 pb-4 flex items-center justify-between border-b border-slate-200 shrink-0">
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Import</h2>
        <button onClick={onBack} className="bg-slate-100 p-2 rounded-full text-slate-500 hover:bg-slate-200">
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <main className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
        
        {/* Drop Zone / Action Area */}
        <div 
          onClick={handleTriggerUpload}
          className="border-2 border-dashed border-primary/30 bg-primary/5 rounded-3xl p-8 flex flex-col items-center justify-center text-center gap-4 transition-all hover:bg-primary/10 hover:border-primary/50 cursor-pointer active:scale-[0.98]"
        >
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-md text-primary">
            <span className="material-symbols-outlined text-3xl">upload_file</span>
          </div>
          <div>
            <p className="text-lg font-bold text-slate-900">Scan or Upload</p>
            <p className="text-sm text-slate-500 max-w-[200px] mx-auto">Supports PDF, JPG, PNG from Photos or Files</p>
          </div>
        </div>

        {/* Queue List */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 px-1">Processing Queue</h3>
          <div className="flex flex-col gap-3">
             {items.map(item => (
               <div key={item.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                    {item.type === 'image' ? (
                       <img src={item.previewUrl} className="w-full h-full object-cover" />
                    ) : (
                       <span className="material-symbols-outlined text-red-500">picture_as_pdf</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 truncate">{item.filename}</p>
                    
                    {isAnalyzing && item.status === 'processing' ? (
                      <div className="flex items-center gap-1.5 mt-1">
                         <span className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
                         <p className="text-xs font-medium text-primary">AI Analyzing...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col mt-0.5">
                         <div className="flex items-center gap-1.5">
                           <div className="w-2 h-2 rounded-full bg-green-500"></div>
                           <p className="text-xs font-medium text-slate-500">Ready</p>
                         </div>
                         {analyzedData && (
                            <p className="text-[10px] text-slate-400 mt-1">
                              Found {analyzedData.metrics.length} metrics • {analyzedData.record.title}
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

      {/* Footer Actions */}
      <div className="p-6 bg-white border-t border-slate-200 shrink-0 pb-10">
        <button 
          onClick={handleSave}
          disabled={!analyzedData || isAnalyzing}
          className={`w-full h-14 rounded-2xl font-bold text-lg shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2
            ${!analyzedData || isAnalyzing 
               ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
               : 'bg-primary text-white shadow-primary/30'}`}
        >
          {isAnalyzing ? (
            <>
               <span className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
               <span>Processing...</span>
            </>
          ) : (
            <>
               <span className="material-symbols-outlined">auto_awesome</span>
               <span>Analyze & Save</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ImportQueue;