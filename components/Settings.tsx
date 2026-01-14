import React from 'react';

interface SettingsProps {
  darkMode: boolean;
}

const Settings: React.FC<SettingsProps> = ({ darkMode }) => {
  const sections = [
    {
      title: 'General',
      items: [
        { icon: 'notifications', label: 'Notifications', value: 'On' },
        { icon: 'language', label: 'Language', value: 'English' },
        { icon: 'cloud_off', label: 'Cloud Backup', value: 'Disabled' },
      ]
    },
    {
      title: 'Storage',
      items: [
        { icon: 'database', label: 'Data Retention', value: 'Forever' },
        { icon: 'compress', label: 'Image Compression', value: 'High' },
      ]
    },
    {
      title: 'About',
      items: [
        { icon: 'info', label: 'Version', value: '1.0.4 (MVP)' },
        { icon: 'help', label: 'Help & Support', value: '' },
      ]
    }
  ];

  return (
    <div className={`min-h-screen pb-32 transition-colors duration-300 ${darkMode ? 'bg-[#0B0E11] text-white' : 'bg-[#f9fafa] text-slate-900'}`}>
      <header className={`px-6 pt-12 pb-6 border-b ${darkMode ? 'border-white/5' : 'border-slate-200'}`}>
        <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>
      </header>
      
      <main className="px-4 py-6 space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h3 className={`px-2 text-xs font-bold uppercase tracking-wider mb-3 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              {section.title}
            </h3>
            <div className={`rounded-2xl overflow-hidden ${darkMode ? 'bg-surface-dark' : 'bg-white shadow-card border border-slate-100'}`}>
              {section.items.map((item, i) => (
                <div 
                  key={item.label} 
                  className={`flex items-center justify-between p-4 cursor-pointer hover:opacity-70 transition-opacity
                    ${i !== section.items.length - 1 ? (darkMode ? 'border-b border-white/5' : 'border-b border-slate-50') : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${darkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
                      <span className="material-symbols-outlined text-[18px] opacity-70">{item.icon}</span>
                    </div>
                    <span className="text-sm font-bold">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm opacity-50 font-medium">{item.value}</span>
                    <span className="material-symbols-outlined text-[16px] opacity-40">chevron_right</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
};

export default Settings;