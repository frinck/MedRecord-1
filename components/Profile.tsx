import React, { useRef, useState } from 'react';
import { formatBytes } from '../utils/healthData';

interface ProfileProps {
  onBack: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  recordCount: number;
  metricCount: number;
  storageBytes: number;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => { ok: boolean; message: string };
  onResetData: () => void;
}

const MAX_LOCAL_QUOTA_BYTES = 5 * 1024 * 1024; // ~5 MB typical localStorage budget

const Profile: React.FC<ProfileProps> = ({
  darkMode,
  setDarkMode,
  recordCount,
  metricCount,
  storageBytes,
  onExportBackup,
  onImportBackup,
  onResetData,
}) => {
  const [statusMessage, setStatusMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const backupInputRef = useRef<HTMLInputElement>(null);

  const storagePct = Math.min(100, Math.max(2, Math.round((storageBytes / MAX_LOCAL_QUOTA_BYTES) * 100)));

  const handleBackupFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const res = onImportBackup(content);
      setStatusMessage({ ok: res.ok, text: res.message });
    };
    reader.onerror = () => {
      setStatusMessage({ ok: false, text: 'Could not read the selected JSON file.' });
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div className={`min-h-screen pb-28 ${darkMode ? 'bg-[#0B0E11] text-white' : 'bg-white text-slate-900'}`}>
      <input
        ref={backupInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleBackupFileChange}
        className="hidden"
      />

      <header className="flex flex-col px-6 pt-12 pb-6">
        <h1 className="text-4xl font-extrabold tracking-tight mb-6">Profile</h1>
        <div className="flex items-center gap-5">
          <div className="relative shrink-0">
            <div className="h-20 w-20 rounded-full overflow-hidden ring-2 ring-primary/20 bg-primary/10 text-primary flex items-center justify-center text-2xl font-extrabold">
              AD
            </div>
            <div
              className={`absolute bottom-0 right-0 h-6 w-6 rounded-full flex items-center justify-center border-2 ${
                darkMode ? 'bg-primary-dark border-[#0B0E11]' : 'bg-primary border-white'
              }`}
            >
              <span className={`material-symbols-outlined text-[14px] ${darkMode ? 'text-black' : 'text-white'}`}>
                check
              </span>
            </div>
          </div>
          <div className="flex flex-col">
            <p className="text-2xl font-bold leading-tight">Alex Doe</p>
            <p className="text-slate-500 text-sm font-medium">
              Local Vault • {recordCount} Records • {metricCount} Metrics
            </p>
          </div>
        </div>
      </header>

      {statusMessage && (
        <div
          className={`mx-4 mb-4 p-3 rounded-2xl text-xs font-medium border ${
            statusMessage.ok
              ? 'bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400'
              : 'bg-red-500/10 border-red-500/30 text-red-500'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <section className="px-4 mb-8">
        <h3 className="px-2 text-xs font-bold uppercase tracking-wider mb-3 text-slate-400">Data Vault</h3>
        <div className={`${darkMode ? 'bg-surface-dark' : 'bg-slate-50'} rounded-2xl overflow-hidden`}>
          {/* Local Storage Meter */}
          <div className={`flex flex-col gap-3 p-5 border-b ${darkMode ? 'border-white/5' : 'border-slate-200/50'}`}>
            <div className="flex justify-between items-end">
              <div className="flex flex-col">
                <p className={`text-sm font-bold ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                  On-Device Storage
                </p>
                <p className="text-xs text-slate-500">Stored locally in browser storage</p>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-1 rounded-md ${
                  darkMode ? 'text-primary-dark bg-primary-dark/10' : 'text-primary bg-primary/10'
                }`}
              >
                {formatBytes(storageBytes)} / 5 MB
              </span>
            </div>
            <div className={`relative w-full h-2 rounded-full overflow-hidden ${darkMode ? 'bg-black/40' : 'bg-slate-200'}`}>
              <div
                className={`absolute top-0 left-0 h-full rounded-full ${darkMode ? 'bg-primary-dark' : 'bg-primary'}`}
                style={{ width: `${storagePct}%` }}
              />
            </div>
          </div>

          {/* Export JSON */}
          <button
            type="button"
            onClick={() => {
              onExportBackup();
              setStatusMessage({ ok: true, text: 'Exported MedRecord JSON backup to your device.' });
            }}
            className={`w-full flex items-center justify-between p-4 border-b cursor-pointer active:opacity-70 ${
              darkMode ? 'border-white/5 hover:bg-white/5' : 'border-slate-200/50 hover:bg-slate-200/50'
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="material-symbols-outlined text-slate-400 text-2xl">ios_share</span>
              <p className="text-sm font-medium">Export All Records (JSON)</p>
            </div>
            <span className="material-symbols-outlined text-slate-400 text-xl">chevron_right</span>
          </button>

          {/* Import JSON */}
          <button
            type="button"
            onClick={() => backupInputRef.current?.click()}
            className={`w-full flex items-center justify-between p-4 cursor-pointer active:opacity-70 ${
              darkMode ? 'hover:bg-white/5' : 'hover:bg-slate-200/50'
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="material-symbols-outlined text-slate-400 text-2xl">download</span>
              <p className="text-sm font-medium">Restore from JSON Backup</p>
            </div>
            <span className="material-symbols-outlined text-slate-400 text-xl">chevron_right</span>
          </button>
        </div>
      </section>

      <section className="px-4 mb-8">
        <h3 className="px-2 text-xs font-bold uppercase tracking-wider mb-3 text-slate-400">
          App Preferences
        </h3>
        <div className={`${darkMode ? 'bg-surface-dark' : 'bg-slate-50'} rounded-2xl overflow-hidden`}>
          {/* Dark Mode */}
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className={`w-full flex items-center justify-between p-4 cursor-pointer border-b ${
              darkMode ? 'border-white/5 hover:bg-white/5' : 'border-slate-200/50 hover:bg-slate-200/50'
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="material-symbols-outlined text-slate-400 text-2xl">dark_mode</span>
              <p className="text-sm font-medium">Dark Mode (Vitals View)</p>
            </div>
            <div
              className={`h-6 w-11 rounded-full relative transition-colors ${
                darkMode ? 'bg-primary-dark' : 'bg-slate-300'
              }`}
            >
              <div
                className={`absolute top-[2px] left-[2px] h-5 w-5 rounded-full bg-white transition-transform ${
                  darkMode ? 'translate-x-5' : ''
                }`}
              />
            </div>
          </button>

          {/* Reset Demo Data */}
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className={`w-full flex items-center justify-between p-4 cursor-pointer ${
                darkMode ? 'hover:bg-red-900/10' : 'hover:bg-red-50'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-red-500 text-2xl">delete_forever</span>
                <p className="text-sm font-medium text-red-500">Reset to Demo Data</p>
              </div>
            </button>
          ) : (
            <div className="p-4 flex items-center justify-between gap-2 bg-red-500/10">
              <span className="text-xs font-bold text-red-500">Erase local changes?</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1 rounded-lg text-xs font-bold bg-slate-500/20"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetData();
                    setConfirmReset(false);
                    setStatusMessage({ ok: true, text: 'Local storage cleared and demo data restored.' });
                  }}
                  className="px-3 py-1 rounded-lg text-xs font-bold bg-red-500 text-white"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 mb-4 text-center">
          <p className="text-xs text-slate-400 font-medium">MedRecord v0.2.0</p>
          <p className="text-[10px] text-slate-500 mt-1">Privacy-First • Local Storage • MIT Open Source</p>
        </div>
      </section>
    </div>
  );
};

export default Profile;
