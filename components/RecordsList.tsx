import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MedicalRecord, SortOrder } from '../types';
import { filterAndSortRecords } from '../utils/healthData';

interface RecordsListProps {
  records: MedicalRecord[];
  darkMode: boolean;
  focusSearchToken: number;
  onDeleteRecord: (recordId: string) => void;
  onNavigateImport: () => void;
}

const RecordsList: React.FC<RecordsListProps> = ({
  records,
  darkMode,
  focusSearchToken,
  onDeleteRecord,
  onNavigateImport,
}) => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusSearchToken > 0) {
      searchInputRef.current?.focus();
    }
  }, [focusSearchToken]);

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'lab', label: 'Labs' },
    { id: 'prescription', label: 'Rx' },
    { id: 'imaging', label: 'Imaging' },
    { id: 'vaccine', label: 'Vaccines' },
  ];

  const filtered = useMemo(
    () => filterAndSortRecords(records, activeFilter, searchQuery, sortOrder),
    [records, activeFilter, searchQuery, sortOrder]
  );

  const getRecordIcon = (type: string) => {
    switch (type) {
      case 'lab':
        return 'biotech';
      case 'prescription':
        return 'prescriptions';
      case 'imaging':
        return 'radiology';
      case 'vaccine':
        return 'vaccines';
      default:
        return 'article';
    }
  };

  const getTagStyle = (type: string) => {
    if (darkMode) {
      return 'bg-white/10 text-white';
    }
    switch (type) {
      case 'lab':
        return 'bg-red-50 text-red-500';
      case 'imaging':
        return 'bg-blue-50 text-blue-500';
      case 'prescription':
        return 'bg-purple-50 text-purple-500';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div
      className={`min-h-screen pb-32 transition-colors duration-300 ${
        darkMode ? 'bg-[#0B0E11] text-white' : 'bg-[#f9fafa] text-slate-900'
      }`}
    >
      <header
        className={`sticky top-0 z-30 px-5 pt-6 pb-4 backdrop-blur-xl border-b transition-colors duration-300 ${
          darkMode ? 'bg-[#0B0E11]/80 border-white/5' : 'bg-[#f9fafa]/90 border-slate-200'
        }`}
      >
        <div className="flex justify-between items-center mb-3">
          <h1 className="text-3xl font-extrabold tracking-tight">Records</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSortOrder((s) => (s === 'newest' ? 'oldest' : 'newest'))}
              title={`Sort: ${sortOrder === 'newest' ? 'Newest first' : 'Oldest first'}`}
              className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 border transition-colors ${
                darkMode
                  ? 'bg-surface-dark border-white/10 hover:bg-white/10'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">sort</span>
              <span>{sortOrder === 'newest' ? 'Newest' : 'Oldest'}</span>
            </button>
            <button
              type="button"
              onClick={onNavigateImport}
              aria-label="Add record"
              className={`p-2 rounded-full ${
                darkMode ? 'bg-primary-dark text-black' : 'bg-primary text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative mb-3">
          <span className="material-symbols-outlined text-[18px] text-slate-400 absolute left-3 top-1/2 -translate-y-1/2">
            search
          </span>
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, clinic, or notes..."
            className={`w-full pl-9 pr-3 py-2 rounded-xl text-sm border focus:outline-none ${
              darkMode
                ? 'bg-surface-dark border-white/10 text-white placeholder:text-slate-500 focus:border-primary-dark'
                : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-primary'
            }`}
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() => setActiveFilter(cat.id)}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap border ${
                activeFilter === cat.id
                  ? darkMode
                    ? 'bg-primary-dark text-black border-primary-dark shadow-neon'
                    : 'bg-slate-800 text-white border-slate-800 shadow-lg'
                  : darkMode
                  ? 'bg-surface-dark text-gray-400 border-white/5 hover:bg-white/5'
                  : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </header>

      <main className="px-4 pt-4 flex flex-col gap-4">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
            <span className="material-symbols-outlined text-5xl mb-3 text-slate-300">folder_off</span>
            <p className="font-medium">No records found</p>
            <p className="text-sm mt-1">Try adjusting your search or category filter</p>
          </div>
        ) : (
          filtered.map((record) => (
            <div
              key={record.id}
              className={`flex flex-col rounded-2xl border shadow-card transition-all ${
                darkMode ? 'bg-surface-dark border-white/5' : 'bg-white border-slate-100'
              }`}
            >
              <div className="p-4 flex gap-4">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${
                    darkMode ? 'bg-background-dark border-white/5' : 'bg-slate-50 border-slate-100'
                  }`}
                >
                  {record.imageUrl ? (
                    <img
                      src={record.imageUrl}
                      alt={record.title}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <span
                      className={`material-symbols-outlined text-[28px] ${
                        darkMode ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {getRecordIcon(record.type)}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <h3
                    className={`text-base font-bold leading-tight mb-1 truncate ${
                      darkMode ? 'text-slate-100' : 'text-slate-900'
                    }`}
                  >
                    {record.title}
                  </h3>
                  <div className="flex items-center gap-1 opacity-60">
                    <span className="material-symbols-outlined text-[14px]">location_on</span>
                    <p className="text-xs font-medium truncate">{record.facility}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className={`text-xs font-bold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {record.date}
                  </span>
                  <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-md ${getTagStyle(record.type)}`}>
                    {record.type}
                  </span>
                </div>
              </div>

              <div
                className={`px-4 py-3 flex items-center justify-between border-t ${
                  darkMode ? 'border-white/5' : 'border-slate-50'
                }`}
              >
                <div className="flex gap-3">
                  {record.status === 'abnormal' ? (
                    <div className="flex items-center gap-1.5 text-alert">
                      <span className="material-symbols-outlined text-[18px]">error</span>
                      <span className="text-xs font-bold">Attention</span>
                    </div>
                  ) : (
                    <div
                      className={`flex items-center gap-1.5 ${
                        darkMode ? 'text-primary-dark' : 'text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">check_circle</span>
                      <span className="text-xs font-bold">Normal</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedRecord(record)}
                  className={`flex items-center gap-1 text-xs font-bold transition-colors ${
                    darkMode ? 'text-slate-300 hover:text-white' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  View Details
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            </div>
          ))
        )}
      </main>

      {/* Record Detail Modal */}
      {selectedRecord && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-3xl p-6 space-y-4 border shadow-2xl ${
              darkMode ? 'bg-surface-dark border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-md ${getTagStyle(selectedRecord.type)}`}>
                  {selectedRecord.type}
                </span>
                <h2 className="text-xl font-extrabold mt-2">{selectedRecord.title}</h2>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedRecord.facility} • {selectedRecord.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="p-1.5 rounded-full hover:bg-slate-500/10"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {selectedRecord.imageUrl && (
              <img
                src={selectedRecord.imageUrl}
                alt={selectedRecord.title}
                className="w-full max-h-56 object-contain rounded-2xl border border-slate-200/30"
              />
            )}

            <p className={`text-sm leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              {selectedRecord.details || 'No additional clinical notes stored for this record.'}
            </p>

            <div className="flex items-center justify-between pt-2 border-t border-slate-500/10">
              <button
                type="button"
                onClick={() => {
                  onDeleteRecord(selectedRecord.id);
                  setSelectedRecord(null);
                }}
                className="text-xs font-bold text-red-500 hover:underline flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">delete</span>
                Delete Record
              </button>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className={`px-4 py-2 rounded-xl text-xs font-bold ${
                  darkMode ? 'bg-primary-dark text-black' : 'bg-primary text-white'
                }`}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecordsList;
