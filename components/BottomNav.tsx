import React from 'react';
import { Screen } from '../types';

interface BottomNavProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
  darkMode: boolean;
}

const BottomNav: React.FC<BottomNavProps> = ({ currentScreen, onNavigate, darkMode }) => {
  const NavItem = ({ screen, icon, label, badgeCount }: { screen: Screen; icon: string; label: string, badgeCount?: number }) => {
    const isActive = currentScreen === screen;
    
    // Active State: Solid Primary Background for Icon Container (Squircle)
    const containerClass = isActive 
      ? (darkMode ? 'bg-primary-dark text-black shadow-neon' : 'bg-primary text-white shadow-lg shadow-primary/30')
      : (darkMode ? 'text-slate-500 hover:bg-white/5' : 'text-slate-400 hover:bg-slate-100');
    
    const textClass = isActive
      ? (darkMode ? 'text-primary-dark' : 'text-primary')
      : 'text-slate-400';

    return (
      <button 
        onClick={() => onNavigate(screen)}
        className="flex flex-col items-center justify-center gap-1 group relative w-16"
      >
        <div className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${containerClass}`}>
            <span className={`material-symbols-outlined text-[26px] ${isActive ? 'icon-filled' : ''}`}>
            {icon}
            </span>
            {badgeCount && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white dark:border-[#161B22]">
                    {badgeCount}
                </span>
            )}
        </div>
        <span className={`text-[10px] font-bold transition-colors ${textClass}`}>{label}</span>
      </button>
    );
  };

  return (
    <div className="fixed bottom-6 left-0 right-0 max-w-md mx-auto w-full px-6 z-40 pointer-events-none flex items-end justify-between gap-4">
        
        {/* Main Floating Pill (Left/Center) */}
        <nav className={`pointer-events-auto flex-1 rounded-[32px] 
          ${darkMode 
            ? 'bg-[#161B22]/90 border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.6)]' 
            : 'bg-white/95 border border-slate-200 shadow-[0_8px_32px_rgba(0,0,0,0.15)]'} 
          backdrop-blur-xl h-[80px] flex items-center justify-evenly px-2`}
        >
            <NavItem screen={Screen.DASHBOARD} icon="space_dashboard" label="Home" badgeCount={1} />
            <NavItem screen={Screen.RECORDS} icon="description" label="Records" />
            <NavItem screen={Screen.PROFILE} icon="person" label="Profile" />
        </nav>

        {/* Separate Search/Filter Button (Right) */}
        <button 
          className={`pointer-events-auto h-[80px] w-[80px] rounded-full flex items-center justify-center shrink-0 border
            ${darkMode 
                ? 'bg-[#161B22]/90 border-white/10 text-white shadow-lg' 
                : 'bg-white/95 border-slate-200 text-slate-800 shadow-xl shadow-slate-200/50'}
            backdrop-blur-xl transition-transform active:scale-95 group`}
        >
           <span className="material-symbols-outlined text-[32px] group-hover:scale-110 transition-transform">search</span>
        </button>

    </div>
  );
};

export default BottomNav;