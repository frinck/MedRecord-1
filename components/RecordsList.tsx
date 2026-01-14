import React, { useState } from 'react';
import { MedicalRecord } from '../types';

interface RecordsListProps {
  records: MedicalRecord[];
  darkMode: boolean;
}

const RecordsList: React.FC<RecordsListProps> = ({ records, darkMode }) => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  
  const categories = [
    { id: 'all', label: 'All' },
    { id: 'lab', label: 'Labs' },
    { id: 'prescription', label: 'Rx' },
    { id: 'imaging', label: 'Imaging' },
    { id: 'vaccine', label: 'Vaccines' },
  ];

  const filtered = activeFilter === 'all' 
    ? records 
    : records.filter(r => r.type === activeFilter);

  // Helper to get icon based on type
  const getRecordIcon = (type: string) => {
    switch (type) {
      case 'lab': return 'biotech';
      case 'prescription': return 'prescriptions';
      case 'imaging': return 'radiology';
      case 'vaccine': return 'vaccines';
      default: return 'article';
    }
  };

  // Helper for tag style
  const getTagStyle = (type: string) => {
    if (darkMode) {
        return 'bg-white/10 text-white';
    }
    switch (type) {
        case 'lab': return 'bg-red-50 text-red-500';
        case 'imaging': return 'bg-blue-50 text-blue-500';
        case 'prescription': return 'bg-purple-50 text-purple-500';
        default: return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className={`min-h-screen pb-32 transition-colors duration-300 ${darkMode ? 'bg-[#0B0E11] text-white' : 'bg-[#f9fafa] text-slate-900'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-30 px-5 pt-6 pb-4 backdrop-blur-xl border-b transition-colors duration-300 ${darkMode ? 'bg-[#0B0E11]/80 border-white/5' : 'bg-[#f9fafa]/90 border-slate-200'}`}>
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-extrabold tracking-tight">Records</h1>
          <button className={`p-2 rounded-full ${darkMode ? 'bg-surface-dark hover:bg-white/10' : 'bg-white hover:bg-slate-50'} transition-colors`}>
            <span className="material-symbols-outlined text-[20px]">sort</span>
          </button>
        </div>
        
        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveFilter(cat.id)}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap border
                ${activeFilter === cat.id 
                  ? (darkMode 
                      ? 'bg-primary-dark text-black border-primary-dark shadow-neon' 
                      : 'bg-slate-800 text-white border-slate-800 shadow-lg')
                  : (darkMode 
                      ? 'bg-surface-dark text-gray-400 border-white/5 hover:bg-white/5' 
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50')
                }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </header>

      {/* List */}
      <main className="px-4 pt-4 flex flex-col gap-4">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
            <span className="material-symbols-outlined text-5xl mb-3 text-slate-300">folder_off</span>
            <p className="font-medium">No records found</p>
            <p className="text-sm mt-1">Try changing the filter</p>
          </div>
        ) : (
          filtered.map((record) => (
             <div key={record.id} className={`flex flex-col rounded-2xl border shadow-card active:scale-[0.99] transition-all
               ${darkMode 
                 ? 'bg-surface-dark border-white/5' 
                 : 'bg-white border-slate-100'}`
             }>
                {/* Top Section: Icon, Content, Date/Tag */}
                <div className="p-4 flex gap-4">
                    {/* Icon Box */}
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border
                        ${darkMode ? 'bg-background-dark border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                        {record.imageUrl ? (
                           <img src={record.imageUrl} className="w-full h-full object-cover rounded-xl" />
                        ) : (
                           <span className={`material-symbols-outlined text-[28px] ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                             {getRecordIcon(record.type)}
                           </span>
                        )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <h3 className={`text-base font-bold leading-tight mb-1 truncate ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                            {record.title}
                        </h3>
                        <div className="flex items-center gap-1 opacity-60">
                            <span className="material-symbols-outlined text-[14px]">location_on</span>
                            <p className="text-xs font-medium truncate">{record.facility}</p>
                        </div>
                    </div>

                    {/* Date & Tag */}
                    <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className={`text-xs font-bold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{record.date}</span>
                        <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-md ${getTagStyle(record.type)}`}>
                            {record.type}
                        </span>
                    </div>
                </div>

                {/* Bottom Section: Status & Action */}
                <div className={`px-4 py-3 flex items-center justify-between border-t ${darkMode ? 'border-white/5' : 'border-slate-50'}`}>
                   <div className="flex gap-3">
                     {record.status === 'abnormal' ? (
                       <div className="flex items-center gap-1.5 text-alert">
                         <span className="material-symbols-outlined text-[18px]">error</span>
                         <span className="text-xs font-bold">Attention</span>
                       </div>
                     ) : (
                        <div className={`flex items-center gap-1.5 ${darkMode ? 'text-primary-dark' : 'text-primary'}`}>
                          <span className="material-symbols-outlined text-[18px]">check_circle</span>
                          <span className="text-xs font-bold">Normal</span>
                        </div>
                     )}
                   </div>
                   
                   <button className={`flex items-center gap-1 text-xs font-bold transition-colors ${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-400 hover:text-slate-700'}`}>
                      View Details
                      <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                   </button>
                </div>
             </div>
          ))
        )}
      </main>
    </div>
  );
};

export default RecordsList;