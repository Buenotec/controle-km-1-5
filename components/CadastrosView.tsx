
import React, { useState } from 'react';
import { Motorista, Veiculo, Fazenda, Turmeiro, Operacao } from '../types';

interface CadastrosViewProps {
  motoristas: Motorista[];
  setMotoristas: React.Dispatch<React.SetStateAction<Motorista[]>>;
  veiculos: Veiculo[];
  setVeiculos: React.Dispatch<React.SetStateAction<Veiculo[]>>;
  fazendas: Fazenda[];
  setFazendas: React.Dispatch<React.SetStateAction<Fazenda[]>>;
  turmeiros: Turmeiro[];
  setTurmeiros: React.Dispatch<React.SetStateAction<Turmeiro[]>>;
  operacoes: Operacao[];
  setOperacoes: React.Dispatch<React.SetStateAction<Operacao[]>>;
  onSaveToCloud: () => Promise<void>;
  isSyncing: boolean;
  senhaExclusao: string;
}

type CadastroSection = 'motoristas' | 'veiculos' | 'fazendas' | 'turmeiros' | 'operacoes';

// Componentes auxiliares movidos para fora do componente principal para evitar bugs de foco
const SectionHeader = ({ title, count, sectionId, expandedSection, toggleSection }: { title: string, count: number, sectionId: CadastroSection, expandedSection: string | null, toggleSection: (id: CadastroSection) => void }) => (
  <button 
    onClick={() => toggleSection(sectionId)}
    className="w-full flex items-center justify-between p-6 bg-white rounded-3xl shadow-sm border border-slate-100 mb-3 active:scale-[0.98] transition-all group"
  >
    <div className="flex items-center gap-3">
      <h3 className="text-[12px] font-black text-slate-800 uppercase tracking-widest">
        {title} <span className="text-slate-400 ml-1">({count})</span>
      </h3>
      <div className="flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
         <span className="text-[7px] font-black text-green-500 uppercase">CLOUD</span>
         <span className="text-[7px]">✅</span>
      </div>
    </div>
    <div className="flex items-center gap-2">
       <span className="text-[8px] font-black text-slate-300 uppercase tracking-tighter group-hover:text-orange-500 transition-colors">
         {expandedSection === sectionId ? 'RECOLHER' : 'EXPANDIR'}
       </span>
       <span className={`text-[10px] text-slate-400 transition-transform duration-300 ${expandedSection === sectionId ? 'rotate-180' : ''}`}>▼</span>
    </div>
  </button>
);

const AddForm = ({ sectionId, newItemName, setNewItemName, newItemExtra, setNewItemExtra, handleAdd, extraPlaceholder }: { sectionId: CadastroSection, newItemName: string, setNewItemName: (v: string) => void, newItemExtra: string, setNewItemExtra: (v: string) => void, handleAdd: (id: CadastroSection) => void, extraPlaceholder?: string }) => (
  <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 mb-4 animate-fadeIn">
    <div className="flex flex-col gap-2">
      <input 
        type="text" 
        placeholder={sectionId === 'veiculos' ? 'Frota' : 'Nome'} 
        value={newItemName}
        onChange={e => setNewItemName(e.target.value)}
        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-orange-500 transition-all"
      />
      {extraPlaceholder && (
        <input 
          type="text" 
          placeholder={extraPlaceholder} 
          value={newItemExtra}
          onChange={e => setNewItemExtra(e.target.value)}
          className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-orange-500 transition-all"
        />
      )}
      <button 
        onClick={() => handleAdd(sectionId)}
        className="w-full py-3 bg-slate-800 text-white rounded-xl text-[9px] font-black uppercase tracking-widest active:scale-95 transition-all shadow-md"
      >
        Adicionar à Lista
      </button>
    </div>
  </div>
);

const CadastrosView: React.FC<CadastrosViewProps> = ({
  motoristas, setMotoristas,
  veiculos, setVeiculos,
  fazendas, setFazendas,
  turmeiros, setTurmeiros,
  operacoes, setOperacoes,
  onSaveToCloud, isSyncing,
  senhaExclusao
}) => {
  const [expandedSection, setExpandedSection] = useState<CadastroSection | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemExtra, setNewItemExtra] = useState('');

  const toggleSection = (section: CadastroSection) => {
    if (expandedSection === section) {
      setExpandedSection(null);
    } else {
      setExpandedSection(section);
      setNewItemName('');
      setNewItemExtra('');
    }
  };

  const handleAdd = (section: CadastroSection) => {
    if (!newItemName) return;
    const id = Math.random().toString(36).substr(2, 9);

    switch(section) {
      case 'motoristas':
        setMotoristas(prev => [...prev, { id, nome: newItemName, matricula: newItemExtra || 'N/A' }]);
        break;
      case 'veiculos':
        setVeiculos(prev => [...prev, { id, frota: newItemName, placa: newItemExtra || 'N/A', modelo: '' }]);
        break;
      case 'fazendas':
        setFazendas(prev => [...prev, { id, nome: newItemName }]);
        break;
      case 'turmeiros':
        setTurmeiros(prev => [...prev, { id, nome: newItemName }]);
        break;
      case 'operacoes':
        setOperacoes(prev => [...prev, { id, nome: newItemName }]);
        break;
    }
    setNewItemName('');
    setNewItemExtra('');
  };

  const handleDeleteWithPassword = (id: string, label: string, section: CadastroSection) => {
    const pwd = window.prompt(`Para excluir "${label}", digite a SENHA DE LOGÍSTICA:`);
    if (pwd === null) return;

    if (pwd === senhaExclusao) {
      if (window.confirm(`Tem certeza que deseja remover "${label}" da base de dados?`)) {
        switch(section) {
          case 'motoristas': setMotoristas(prev => prev.filter(i => i.id !== id)); break;
          case 'veiculos': setVeiculos(prev => prev.filter(i => i.id !== id)); break;
          case 'fazendas': setFazendas(prev => prev.filter(i => i.id !== id)); break;
          case 'turmeiros': setTurmeiros(prev => prev.filter(i => i.id !== id)); break;
          case 'operacoes': setOperacoes(prev => prev.filter(i => i.id !== id)); break;
        }
      }
    } else {
      window.alert('Senha incorreta! Operação cancelada.');
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn pb-24">
      {/* Cabeçalho da Aba */}
      <div className="bg-slate-800 p-6 rounded-3xl shadow-lg text-white border-b-4 border-orange-500 mb-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full -mr-12 -mt-12"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-orange-400">Base de Dados Viação UNI</h2>
            <span className="bg-orange-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full">GLOBAL</span>
          </div>
          <p className="text-[9px] opacity-70 font-bold uppercase leading-relaxed">
            Todas as alterações abaixo são refletidas automaticamente em todos os dispositivos após sincronização.
          </p>
        </div>
      </div>

      {/* Seções Accordion */}
      
      {/* 1. MOTORISTAS */}
      <div>
        <SectionHeader title="Motoristas" count={motoristas.length} sectionId="motoristas" expandedSection={expandedSection} toggleSection={toggleSection} />
        {expandedSection === 'motoristas' && (
          <div className="bg-white p-4 rounded-b-3xl -mt-6 mb-3 border-x border-b border-slate-100 shadow-sm animate-fadeIn">
            <AddForm 
              sectionId="motoristas" 
              newItemName={newItemName} 
              setNewItemName={setNewItemName} 
              newItemExtra={newItemExtra} 
              setNewItemExtra={setNewItemExtra} 
              handleAdd={handleAdd} 
              extraPlaceholder="Matrícula" 
            />
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2 scrollbar-hide">
              {motoristas.map(m => (
                <div key={m.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-800 uppercase">{m.nome}</span>
                    <span className="text-[8px] font-bold text-slate-400 uppercase">Matrícula: {m.matricula}</span>
                  </div>
                  <button onClick={() => handleDeleteWithPassword(m.id, m.nome, 'motoristas')} className="text-red-300 hover:text-red-500 p-2">✕</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. VEÍCULOS */}
      <div>
        <SectionHeader title="Veículos / Frota" count={veiculos.length} sectionId="veiculos" expandedSection={expandedSection} toggleSection={toggleSection} />
        {expandedSection === 'veiculos' && (
          <div className="bg-white p-4 rounded-b-3xl -mt-6 mb-3 border-x border-b border-slate-100 shadow-sm animate-fadeIn">
            <AddForm 
              sectionId="veiculos" 
              newItemName={newItemName} 
              setNewItemName={setNewItemName} 
              newItemExtra={newItemExtra} 
              setNewItemExtra={setNewItemExtra} 
              handleAdd={handleAdd} 
              extraPlaceholder="Placa" 
            />
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2 scrollbar-hide">
              {veiculos.map(v => (
                <div key={v.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-800 uppercase">FROTA {v.frota}</span>
                    <span className="text-[8px] font-bold text-slate-400 uppercase">Placa: {v.placa}</span>
                  </div>
                  <button onClick={() => handleDeleteWithPassword(v.id, v.frota, 'veiculos')} className="text-red-300 hover:text-red-500 p-2">✕</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. OPERAÇÕES */}
      <div>
        <SectionHeader title="Operações" count={operacoes.length} sectionId="operacoes" expandedSection={expandedSection} toggleSection={toggleSection} />
        {expandedSection === 'operacoes' && (
          <div className="bg-white p-4 rounded-b-3xl -mt-6 mb-3 border-x border-b border-slate-100 shadow-sm animate-fadeIn">
            <AddForm 
              sectionId="operacoes" 
              newItemName={newItemName} 
              setNewItemName={setNewItemName} 
              newItemExtra={newItemExtra} 
              setNewItemExtra={setNewItemExtra} 
              handleAdd={handleAdd} 
            />
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2 scrollbar-hide">
              {operacoes.map(o => (
                <div key={o.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-black text-slate-800 uppercase">{o.nome}</span>
                  <button onClick={() => handleDeleteWithPassword(o.id, o.nome, 'operacoes')} className="text-red-300 hover:text-red-500 p-2">✕</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4. FAZENDAS / DESTINOS */}
      <div>
        <SectionHeader title="Fazendas / Destinos" count={fazendas.length} sectionId="fazendas" expandedSection={expandedSection} toggleSection={toggleSection} />
        {expandedSection === 'fazendas' && (
          <div className="bg-white p-4 rounded-b-3xl -mt-6 mb-3 border-x border-b border-slate-100 shadow-sm animate-fadeIn">
            <AddForm 
              sectionId="fazendas" 
              newItemName={newItemName} 
              setNewItemName={setNewItemName} 
              newItemExtra={newItemExtra} 
              setNewItemExtra={setNewItemExtra} 
              handleAdd={handleAdd} 
            />
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2 scrollbar-hide">
              {fazendas.map(f => (
                <div key={f.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-black text-slate-800 uppercase">{f.nome}</span>
                  <button onClick={() => handleDeleteWithPassword(f.id, f.nome, 'fazendas')} className="text-red-300 hover:text-red-500 p-2">✕</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 5. TURMEIROS */}
      <div>
        <SectionHeader title="Turmeiros" count={turmeiros.length} sectionId="turmeiros" expandedSection={expandedSection} toggleSection={toggleSection} />
        {expandedSection === 'turmeiros' && (
          <div className="bg-white p-4 rounded-b-3xl -mt-6 mb-3 border-x border-b border-slate-100 shadow-sm animate-fadeIn">
            <AddForm 
              sectionId="turmeiros" 
              newItemName={newItemName} 
              setNewItemName={setNewItemName} 
              newItemExtra={newItemExtra} 
              setNewItemExtra={setNewItemExtra} 
              handleAdd={handleAdd} 
            />
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2 scrollbar-hide">
              {turmeiros.map(t => (
                <div key={t.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-black text-slate-800 uppercase">{t.nome}</span>
                  <button onClick={() => handleDeleteWithPassword(t.id, t.nome, 'turmeiros')} className="text-red-300 hover:text-red-500 p-2">✕</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Botão de Sincronização Final */}
      <div className="mt-8 bg-slate-100/50 p-6 rounded-3xl border-2 border-dashed border-slate-200 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-orange-500 animate-ping' : 'bg-green-500'}`}></div>
          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Status Cloud</span>
        </div>
        <button 
          onClick={onSaveToCloud}
          disabled={isSyncing}
          className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${isSyncing ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-slate-800 text-white hover:bg-orange-500 shadow-xl shadow-slate-800/10'}`}
        >
          {isSyncing ? 'Processando Sincronismo...' : 'Sincronizar Todas as Tabelas'}
        </button>
        <p className="text-[7px] text-slate-400 font-bold uppercase mt-3">Sincronize para disponibilizar os dados em todos os terminais.</p>
      </div>
    </div>
  );
};

export default CadastrosView;
