import React from 'react';

interface ProfileProps {
  onBack: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
}

const Profile: React.FC<ProfileProps> = ({ onBack, darkMode, setDarkMode }) => {
  return (
    <div className={`min-h-screen pb-28 ${darkMode ? 'bg-[#0B0E11] text-white' : 'bg-white text-slate-900'}`}>
      
      {/* Header */}
      <header className="flex flex-col px-6 pt-12 pb-6">
        <h1 className="text-4xl font-extrabold tracking-tight mb-6">Profile</h1>
        <div className="flex items-center gap-5">
          <div className="relative shrink-0">
            <div className="h-20 w-20 rounded-full overflow-hidden ring-2 ring-primary/20">
               <img src="https://picsum.photos/200/200" className="w-full h-full object-cover" alt="Profile" />
            </div>
            <div className={`absolute bottom-0 right-0 h-6 w-6 rounded-full flex items-center justify-center border-2 ${darkMode ? 'bg-primary-dark border-[#0B0E11]' : 'bg-primary border-white'}`}>
              <span className={`material-symbols-outlined text-[14px] ${darkMode ? 'text-black' : 'text-white'}`}>check</span>
            </div>
          </div>
          <div className="flex flex-col">
            <p className="text-2xl font-bold leading-tight">Alex Doe</p>
            <p className="text-slate-500 text-sm font-medium">Local Account • Member since 2023</p>
          </div>
        </div>
      </header>

      {/* --- TABLE 1: DATA VAULT --- */}
      <section className="px-4 mb-8">
        <h3 className="px-2 text-xs font-bold uppercase tracking-wider mb-3 text-slate-400">Data Vault</h3>
        <div className={`${darkMode ? 'bg-surface-dark' : 'bg-slate-50'} rounded-2xl overflow-hidden`}>
          
          {/* HealthKit Toggle */}
          <div className={`flex items-center justify-between p-4 border-b ${darkMode ? 'border-white/5' : 'border-slate-200/50'}`}>
            <div className="flex items-center gap-4">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${darkMode ? 'bg-background-dark text-primary-dark' : 'bg-white text-primary'}`}>
                <span className="material-symbols-outlined text-2xl">favorite</span>
              </div>
              <div className="flex flex-col">
                <p className="text-sm font-bold">HealthKit Sync</p>
                <div className={`flex items-center gap-1.5 text-[10px] font-medium ${darkMode ? 'text-primary-dark' : 'text-primary'}`}>
                  <span className="relative flex h-1.5 w-1.5">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${darkMode ? 'bg-primary-dark' : 'bg-primary'}`}></span>
                    <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${darkMode ? 'bg-primary-dark' : 'bg-primary'}`}></span>
                  </span>
                  Active
                </div>
              </div>
            </div>
            <label className="relative inline-flex cursor-pointer items-center">
              <input type="checkbox" className="peer sr-only" defaultChecked />
              <div className={`h-6 w-11 rounded-full peer-focus:outline-none after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white ${darkMode ? 'bg-gray-700 peer-checked:bg-primary-dark' : 'bg-slate-300 peer-checked:bg-primary'}`}></div>
            </label>
          </div>

          {/* Local Storage Meter */}
          <div className={`flex flex-col gap-3 p-5 border-b ${darkMode ? 'border-white/5' : 'border-slate-200/50'}`}>
             <div className="flex justify-between items-end">
               <div className="flex flex-col">
                 <p className={`text-sm font-bold ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>On-Device Storage</p>
                 <p className="text-xs text-slate-500">Encrypted with Device Passcode</p>
               </div>
               <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${darkMode ? 'text-primary-dark bg-primary-dark/10' : 'text-primary bg-primary/10'}`}>150MB / 2GB</span>
             </div>
             <div className={`relative w-full h-2 rounded-full overflow-hidden ${darkMode ? 'bg-black/40' : 'bg-slate-200'}`}>
                <div className={`absolute top-0 left-0 h-full rounded-full ${darkMode ? 'bg-primary-dark' : 'bg-primary'}`} style={{ width: '18%' }}></div>
             </div>
          </div>

          {/* Export */}
           <div className={`flex items-center justify-between p-4 cursor-pointer active:opacity-70 ${darkMode ? 'hover:bg-white/5' : 'hover:bg-slate-200/50'}`}>
              <div className="flex items-center gap-4">
                 <span className="material-symbols-outlined text-slate-400 text-2xl">ios_share</span>
                 <p className="text-sm font-medium">Export All Records</p>
              </div>
              <span className="material-symbols-outlined text-slate-400 text-xl">chevron_right</span>
           </div>
        </div>
      </section>

      {/* --- TABLE 2: APP PREFERENCES --- */}
      <section className="px-4 mb-8">
        <h3 className="px-2 text-xs font-bold uppercase tracking-wider mb-3 text-slate-400">App Preferences</h3>
        <div className={`${darkMode ? 'bg-surface-dark' : 'bg-slate-50'} rounded-2xl overflow-hidden`}>
          
          {/* Dark Mode */}
          <div 
             onClick={() => setDarkMode(!darkMode)}
             className={`flex items-center justify-between p-4 cursor-pointer border-b ${darkMode ? 'border-white/5 hover:bg-white/5' : 'border-slate-200/50 hover:bg-slate-200/50'}`}
          >
             <div className="flex items-center gap-4">
               <span className="material-symbols-outlined text-slate-400 text-2xl">dark_mode</span>
               <p className="text-sm font-medium">Dark Mode (Vitals View)</p>
             </div>
             <label className="relative inline-flex cursor-pointer items-center pointer-events-none">
                <input type="checkbox" className="peer sr-only" checked={darkMode} readOnly />
                <div className={`h-6 w-11 rounded-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white ${darkMode ? 'bg-gray-700 peer-checked:bg-primary-dark' : 'bg-slate-300 peer-checked:bg-primary'}`}></div>
             </label>
          </div>

          {/* Notifications */}
          <div className={`flex items-center justify-between p-4 border-b ${darkMode ? 'border-white/5' : 'border-slate-200/50'}`}>
             <div className="flex items-center gap-4">
               <span className="material-symbols-outlined text-slate-400 text-2xl">notifications</span>
               <p className="text-sm font-medium">Notifications</p>
             </div>
             <label className="relative inline-flex cursor-pointer items-center">
                <input type="checkbox" className="peer sr-only" defaultChecked />
                <div className={`h-6 w-11 rounded-full peer-focus:outline-none after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white ${darkMode ? 'bg-gray-700 peer-checked:bg-primary-dark' : 'bg-slate-300 peer-checked:bg-primary'}`}></div>
             </label>
          </div>

          {/* App Lock */}
          <div className={`flex items-center justify-between p-4 cursor-pointer border-b ${darkMode ? 'border-white/5 hover:bg-white/5' : 'border-slate-200/50 hover:bg-slate-200/50'}`}>
             <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-slate-400 text-2xl">lock</span>
                <p className="text-sm font-medium">App Lock (FaceID)</p>
             </div>
             <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-medium">Enabled</span>
                <span className="material-symbols-outlined text-slate-400 text-xl">chevron_right</span>
             </div>
          </div>

          {/* Clear Data (Red) */}
          <div className={`flex items-center justify-between p-4 cursor-pointer group ${darkMode ? 'hover:bg-red-900/10' : 'hover:bg-red-50'}`}>
             <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-red-500 text-2xl">delete_forever</span>
                <p className="text-sm font-medium text-red-500">Erase All Data</p>
             </div>
          </div>

        </div>
        
        <div className="mt-8 mb-4 text-center">
           <p className="text-xs text-slate-400 font-medium">MedRecord v1.0.4 (MVP)</p>
           <p className="text-[10px] text-slate-500 mt-1">Privacy-First • Local Storage • Open Source</p>
        </div>
      </section>

    </div>
  );
};

export default Profile;