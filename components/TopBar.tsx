import React from 'react';

interface TopBarProps {
    currentView: 'mentions' | 'remixes';
    setView: (view: 'mentions' | 'remixes') => void;
}

const TopBar: React.FC<TopBarProps> = ({ currentView, setView }) => {
    const baseClasses = "px-4 py-2 text-sm font-bold rounded-full transition-all duration-300 focus:outline-none";
    const activeClasses = "bg-slate-800 text-white shadow-md";
    const inactiveClasses = "bg-transparent text-slate-500 hover:text-slate-800";

    return (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-auto animate-fade-in">
            <div className="bg-white/70 backdrop-blur-lg rounded-full shadow-xl border border-white/30 p-1.5 flex items-center justify-center text-center space-x-2">
                <button 
                    onClick={() => setView('mentions')}
                    className={`${baseClasses} ${currentView === 'mentions' ? activeClasses : inactiveClasses}`}
                >
                    Agradecimientos
                </button>
                <button 
                    onClick={() => setView('remixes')}
                    className={`${baseClasses} ${currentView === 'remixes' ? activeClasses : inactiveClasses}`}
                >
                    Comunidad
                </button>
            </div>
        </div>
    );
};

export default TopBar;