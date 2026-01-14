import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  darkMode: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, darkMode }) => {
  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-[#0B0E11] text-white font-mono' : 'bg-[#f9fafa] text-slate-900 font-display'}`}>
      <div className="relative max-w-md mx-auto min-h-screen bg-background-light dark:bg-background-dark shadow-2xl overflow-hidden flex flex-col">
        {children}
      </div>
    </div>
  );
};

export default Layout;