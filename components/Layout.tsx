
import React from 'react';
import { AppTab } from '../types';
import { COLORS } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  title: string;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, title }) => {
  const tabs: { id: AppTab; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Painel', icon: '📊' },
    { id: 'registro', label: 'Registro', icon: '📝' },
    { id: 'mapas', label: 'Logística', icon: '📍' }, // Nova Aba
    { id: 'cadastros', label: 'Gestão', icon: '⚙️' },
    { id: 'arquitetura', label: 'Projeto', icon: '🏗️' },
  ];

  const getTabLabel = (id: AppTab) => {
    switch(id) {
      case 'dashboard': return 'PAINEL';
      case 'registro': return 'REGISTRO';
      case 'mapas': return 'LOGÍSTICA';
      case 'cadastros': return 'GESTÃO';
      case 'arquitetura': return 'PROJETO';
      default: return title;
    }
  }

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto bg-white shadow-xl relative overflow-hidden">
      <header 
        className="p-4 flex items-center justify-between sticky top-0 z-30 shadow-md"
        style={{ backgroundColor: COLORS.primary }}
      >
        <div className="flex items-center gap-3">
          <div className="bg-white p-1 rounded-lg h-11 w-11 flex items-center justify-center font-black text-slate-800 text-xl shadow-inner border border-slate-200">
            KM
          </div>
          <div className="flex flex-col">
            <h1 className="text-white font-bold text-base leading-tight tracking-tight flex items-center gap-1.5">
              <span>🚌</span>
              Viação UNI - Sistema de Frota
            </h1>
            <div className="flex flex-col">
              <span className="text-[10px] text-blue-400 font-black uppercase tracking-wider mt-0.5 inline-block">
                CONTROLE DE KM
              </span>
              <div className="h-[2px] w-full bg-orange-500 mt-0.5 rounded-full"></div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center border-l border-white/20 pl-3 h-8">
          <span className="text-white/90 text-[10px] font-black uppercase tracking-widest text-right leading-none">
            {getTabLabel(activeTab)}
          </span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-24 p-4 bg-gray-50">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-200 flex justify-around p-2 z-20 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center p-2 rounded-xl transition-all ${
              activeTab === tab.id ? 'scale-110' : 'text-slate-300'
            }`}
          >
            <span className={`text-2xl mb-1 ${activeTab === tab.id ? 'opacity-100' : 'opacity-40 grayscale'}`}>{tab.icon}</span>
            <span className={`text-[10px] font-black uppercase tracking-wider ${activeTab === tab.id ? 'text-slate-800' : 'text-slate-300'}`}>{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
