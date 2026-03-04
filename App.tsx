
import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import KMForm from './components/KMForm';
import ArchitectureView from './components/ArchitectureView';
import LogisticaView from './components/LogisticaView';
import CadastrosView from './components/CadastrosView';
import { AppTab, RegistroKM, Motorista, Veiculo, Fazenda, Turmeiro, Operacao } from './types';
import { MOCK_MOTORISTAS, MOCK_VEICULOS, MOCK_FAZENDAS, MOCK_TURMEIROS } from './constants';
import { googleSheetsService } from './services/googleSheetsService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('registro');
  const [registros, setRegistros] = useState<RegistroKM[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const [passwords, setPasswords] = useState(() => {
    const saved = localStorage.getItem('uni_passwords');
    return saved ? JSON.parse(saved) : { projeto: '1234', logistica: '1234' };
  });
  const [authorizedTabs, setAuthorizedTabs] = useState<Record<string, boolean>>({});

  // Estados dos cadastros com persistência local
  const [motoristas, setMotoristas] = useState<Motorista[]>(() => JSON.parse(localStorage.getItem('uni_motoristas') || JSON.stringify(MOCK_MOTORISTAS)));
  const [veiculos, setVeiculos] = useState<Veiculo[]>(() => JSON.parse(localStorage.getItem('uni_veiculos') || JSON.stringify(MOCK_VEICULOS)));
  const [fazendas, setFazendas] = useState<Fazenda[]>(() => JSON.parse(localStorage.getItem('uni_fazendas') || JSON.stringify(MOCK_FAZENDAS)));
  const [turmeiros, setTurmeiros] = useState<Turmeiro[]>(() => JSON.parse(localStorage.getItem('uni_turmeiros') || JSON.stringify(MOCK_TURMEIROS)));
  const [operacoes, setOperacoes] = useState<Operacao[]>(() => JSON.parse(localStorage.getItem('uni_operacoes') || '[{"id":"1","nome":"Linha Regular"},{"id":"2","nome":"Fretamento"}]'));

  const syncRegistrosToCloud = useCallback(async (currentRegistros: RegistroKM[]) => {
    try {
      const syncedIds = await googleSheetsService.syncToCloud(currentRegistros, motoristas, veiculos, operacoes, fazendas, turmeiros);
      if (syncedIds.length > 0) {
        setRegistros(prev => {
          const updated = prev.map(r => syncedIds.includes(r.id) ? { ...r, sincronizado: true } : r);
          localStorage.setItem('km_registros', JSON.stringify(updated));
          return updated;
        });
      }
    } catch (e) {
      console.warn("Sincronização pendente.");
    }
  }, [motoristas, veiculos, operacoes, fazendas, turmeiros]);

  const handleSyncAll = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      // 1. Tentar sincronizar registros pendentes
      await syncRegistrosToCloud(registros);
      
      // 2. Carregar tabelas de cadastro (Catálogo)
      const cloudCatalog = await googleSheetsService.loadCatalog();
      if (cloudCatalog) {
        if (cloudCatalog.motoristas) setMotoristas(cloudCatalog.motoristas);
        if (cloudCatalog.veiculos) setVeiculos(cloudCatalog.veiculos);
        if (cloudCatalog.fazendas) setFazendas(cloudCatalog.fazendas);
        if (cloudCatalog.turmeiros) setTurmeiros(cloudCatalog.turmeiros);
        if (cloudCatalog.operacoes) setOperacoes(cloudCatalog.operacoes);
      }
      
      // 3. Carregar histórico de registros
      const cloudRegs = await googleSheetsService.loadRegistrosFromCloud(motoristas, veiculos, operacoes);
      if (cloudRegs && cloudRegs.length > 0) {
        setRegistros(prev => {
          const pendentes = prev.filter(r => !r.sincronizado);
          const combined = [...pendentes, ...cloudRegs];
          const unique = combined.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
          localStorage.setItem('km_registros', JSON.stringify(unique));
          return unique;
        });
      }
    } catch (e) {
      console.error("Falha total na sincronização:", e);
    } finally { 
      setIsSyncing(false); 
    }
  };

  const handleSaveCatalog = async () => {
    setIsSyncing(true);
    try {
      const catalog = { motoristas, veiculos, fazendas, turmeiros, operacoes };
      await googleSheetsService.saveCatalog(catalog);
      window.alert('Tabelas sincronizadas com sucesso na nuvem!');
    } catch (e) {
      window.alert('Erro ao sincronizar tabelas. Verifique a configuração e permissões.');
    } finally { setIsSyncing(false); }
  };

  useEffect(() => {
    const saved = localStorage.getItem('km_registros');
    if (saved) setRegistros(JSON.parse(saved));
    handleSyncAll();
  }, []);

  // Salvar estados no localStorage para uso offline
  useEffect(() => {
    localStorage.setItem('uni_passwords', JSON.stringify(passwords));
    localStorage.setItem('uni_motoristas', JSON.stringify(motoristas));
    localStorage.setItem('uni_veiculos', JSON.stringify(veiculos));
    localStorage.setItem('uni_fazendas', JSON.stringify(fazendas));
    localStorage.setItem('uni_turmeiros', JSON.stringify(turmeiros));
    localStorage.setItem('uni_operacoes', JSON.stringify(operacoes));
  }, [passwords, motoristas, veiculos, fazendas, turmeiros, operacoes]);

  const handleSaveRegistro = async (novo: RegistroKM) => {
    const updated = [novo, ...registros];
    setRegistros(updated);
    localStorage.setItem('km_registros', JSON.stringify(updated));
    await syncRegistrosToCloud(updated);
    setActiveTab('dashboard');
  };

  const handleDeleteRegistro = (id: string) => {
    const updated = registros.filter(r => r.id !== id);
    setRegistros(updated);
    localStorage.setItem('km_registros', JSON.stringify(updated));
  };

  const PasswordScreen = ({ tabKey, onSuccess }: { tabKey: 'projeto' | 'logistica', onSuccess: () => void }) => {
    const [typed, setTyped] = useState('');
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white rounded-3xl border border-slate-100 shadow-sm animate-fadeIn min-h-[400px]">
        <div className="bg-slate-50 w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-inner border border-slate-100">🔒</div>
        <h3 className="font-black text-slate-800 text-xs uppercase tracking-widest mb-2 text-center">Acesso Restrito</h3>
        <p className="text-[10px] text-slate-400 font-bold mb-6 uppercase tracking-tight text-center">Digite a senha para visualizar a área de {tabKey === 'projeto' ? 'projeto' : 'logística'}</p>
        <input 
          type="password" 
          placeholder="Senha"
          value={typed}
          onChange={(e) => {
            setTyped(e.target.value);
            if (e.target.value === passwords[tabKey]) onSuccess();
          }}
          className="w-full max-w-[200px] p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 focus:border-orange-500 outline-none text-center font-black tracking-[1em] text-lg transition-all"
        />
      </div>
    );
  };

  const getLastKmForVeiculo = useCallback((veiculoId: string) => {
    const lastReg = registros.find(r => r.veiculoId === veiculoId);
    return lastReg ? lastReg.kmFinal : undefined;
  }, [registros]);

  return (
    <Layout activeTab={activeTab} setActiveTab={(tab) => {
      if (tab !== 'arquitetura' && tab !== 'mapas' && tab !== 'cadastros') setAuthorizedTabs({});
      setActiveTab(tab);
    }} title={activeTab.toUpperCase()}>
      <div className="fixed top-14 left-0 right-0 z-40 px-4 py-2 bg-slate-900 flex justify-between items-center shadow-lg">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-[8px] font-black text-white/70 uppercase tracking-widest">
            UNI Cloud Online
          </span>
        </div>
        <button onClick={handleSyncAll} disabled={isSyncing} className={`text-[7px] font-black uppercase border px-3 py-1 rounded-full transition-all ${isSyncing ? 'text-slate-500 border-slate-700' : 'text-orange-400 border-orange-400/40 bg-orange-400/5 hover:bg-orange-400/10'}`}>
          {isSyncing ? 'Carregando...' : 'Atualizar Dados'}
        </button>
      </div>

      <div className="pt-10">
        {activeTab === 'dashboard' && <Dashboard registros={registros} motoristas={motoristas} veiculos={veiculos} turmeiros={turmeiros} onDelete={handleDeleteRegistro} senhaExclusao={passwords.logistica} />}
        {activeTab === 'registro' && <KMForm onSave={handleSaveRegistro} motoristas={motoristas} veiculos={veiculos} fazendas={fazendas} turmeiros={turmeiros} operacoes={operacoes} getLastKm={getLastKmForVeiculo} />}
        
        {activeTab === 'mapas' && (
          authorizedTabs.logistica ? <LogisticaView registros={registros} fazendas={fazendas} motoristas={motoristas} /> : 
          <PasswordScreen tabKey="logistica" onSuccess={() => setAuthorizedTabs({...authorizedTabs, logistica: true})} />
        )}

        {activeTab === 'arquitetura' && (
          authorizedTabs.projeto ? <ArchitectureView passwords={passwords} setPasswords={setPasswords} /> : 
          <PasswordScreen tabKey="projeto" onSuccess={() => setAuthorizedTabs({...authorizedTabs, projeto: true})} />
        )}

        {activeTab === 'cadastros' && (
          authorizedTabs.logistica ? (
            <CadastrosView 
              motoristas={motoristas} setMotoristas={setMotoristas}
              veiculos={veiculos} setVeiculos={setVeiculos}
              fazendas={fazendas} setFazendas={setFazendas}
              turmeiros={turmeiros} setTurmeiros={setTurmeiros}
              operacoes={operacoes} setOperacoes={setOperacoes}
              onSaveToCloud={handleSaveCatalog}
              isSyncing={isSyncing}
              senhaExclusao={passwords.logistica}
            />
          ) : (
            <PasswordScreen tabKey="logistica" onSuccess={() => setAuthorizedTabs({...authorizedTabs, logistica: true})} />
          )
        )}
      </div>
    </Layout>
  );
};

export default App;
