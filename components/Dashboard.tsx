
import React, { useState, useMemo, useCallback } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { RegistroKM, Motorista, Veiculo, Turmeiro } from '../types';
import { analyzeFleetKMs } from '../services/geminiService';

interface DashboardProps {
  registros: RegistroKM[];
  motoristas: Motorista[];
  veiculos: Veiculo[];
  turmeiros: Turmeiro[];
  onDelete: (id: string) => void;
  senhaExclusao: string;
}

const Dashboard: React.FC<DashboardProps> = ({ registros, motoristas, veiculos, turmeiros, onDelete, senhaExclusao }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAIAnalysis = async () => {
    if (filteredRegistros.length === 0) return;
    setIsAnalyzing(true);
    try {
      const dataToAnalyze = filteredRegistros.slice(0, 20).map(reg => ({
        data: reg.data,
        motorista: motoristas.find(m => m.id === reg.motoristaId)?.nome,
        kmProdutivo: reg.kmProdutivo,
        veiculo: veiculos.find(v => v.id === reg.veiculoId)?.frota
      }));
      const result = await analyzeFleetKMs(dataToAnalyze);
      setAiAnalysis(result || 'Não foi possível gerar a análise.');
    } catch (error) {
      setAiAnalysis('Erro ao processar análise inteligente.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const filteredRegistros = useMemo(() => {
    return registros.filter(reg => {
      const motoristaNome = motoristas.find(m => m.id === reg.motoristaId)?.nome.toLowerCase() || '';
      const placaVeiculo = veiculos.find(v => v.id === reg.veiculoId)?.placa.toLowerCase() || '';
      const matchesSearch = motoristaNome.includes(searchTerm.toLowerCase()) || placaVeiculo.includes(searchTerm.toLowerCase());
      const matchesDate = (!startDate || reg.data >= startDate) && (!endDate || reg.data <= endDate);
      return matchesSearch && matchesDate;
    });
  }, [registros, searchTerm, startDate, endDate, motoristas, veiculos]);

  const totalKm = useMemo(() => filteredRegistros.reduce((acc, curr) => acc + (curr.kmProdutivo || 0), 0), [filteredRegistros]);
  
  const chartData = useMemo(() => {
    return [...filteredRegistros]
      .sort((a, b) => a.data.localeCompare(b.data))
      .slice(-10)
      .map(reg => ({
        label: reg.data.split('-').reverse().slice(0, 2).join('-'),
        km: reg.kmProdutivo || 0,
        motorista: motoristas.find(m => m.id === reg.motoristaId)?.nome.split(' ')[0] || 'Mot.'
      }));
  }, [filteredRegistros, motoristas]);

  const handleExportCSV = () => {
    if (filteredRegistros.length === 0) return;

    const headers = ["ID", "Data", "Motorista", "Frota", "Placa", "KM Inicial", "KM Final", "KM Produtivo", "Dispositivo"];
    const csvRows = filteredRegistros.map(reg => {
      const motorista = motoristas.find(m => m.id === reg.motoristaId)?.nome || 'N/A';
      const veiculo = veiculos.find(v => v.id === reg.veiculoId);
      return [
        reg.id,
        reg.data.split('-').reverse().join('-'),
        `"${motorista}"`,
        veiculo?.frota || 'N/A',
        veiculo?.placa || 'N/A',
        reg.kmInicial,
        reg.kmFinal,
        reg.kmProdutivo,
        reg.dispositivoId
      ].join(',');
    });

    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `relatorio_km_uni_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteWithPassword = useCallback((id: string) => {
    const pwd = window.prompt('Para excluir este registro, digite a SENHA DE LOGÍSTICA:');
    if (pwd === null) return;
    
    if (pwd === senhaExclusao) {
      if(window.confirm('Deseja excluir este registro permanentemente?')) {
        onDelete(id);
      }
    } else {
      window.alert('Senha incorreta! Acesso negado.');
    }
  }, [senhaExclusao, onDelete]);

  return (
    <div className="space-y-6 animate-fadeIn pb-20">
      <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 space-y-4">
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="Buscar motorista ou placa..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl text-xs font-bold focus:border-orange-500 outline-none transition-all"
          />
          <button 
            onClick={handleExportCSV}
            type="button"
            className="bg-slate-800 text-white p-4 rounded-2xl shadow-lg active:scale-95 transition-all flex items-center justify-center"
          >
            📥
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <span className="absolute -top-2 left-3 bg-white px-1 text-[8px] font-black text-slate-400 uppercase">Início</span>
            <input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} className="w-full p-3 bg-slate-50 border-2 border-slate-50 rounded-xl text-[10px] font-bold outline-none" />
          </div>
          <div className="relative">
            <span className="absolute -top-2 left-3 bg-white px-1 text-[8px] font-black text-slate-400 uppercase">Fim</span>
            <input type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} className="w-full p-3 bg-slate-50 border-2 border-slate-50 rounded-xl text-[10px] font-bold outline-none" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-slate-800 p-5 rounded-3xl shadow-sm text-white border-b-4 border-orange-500">
          <p className="text-[9px] font-black uppercase tracking-widest text-orange-400 mb-1">Total KM Produtivo</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black">{totalKm}</span>
            <span className="text-[10px] opacity-50 font-bold uppercase">km</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Registros</p>
          <p className="text-2xl font-black text-slate-800">{filteredRegistros.length}</p>
        </div>
      </div>

      <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">✨ Insights Inteligentes (Gemini)</h3>
          <button 
            onClick={handleAIAnalysis}
            disabled={isAnalyzing || filteredRegistros.length === 0}
            className={`text-[8px] font-black uppercase px-3 py-1.5 rounded-full transition-all ${isAnalyzing ? 'bg-slate-100 text-slate-400' : 'bg-orange-500 text-white shadow-md active:scale-95'}`}
          >
            {isAnalyzing ? 'Analisando...' : 'Gerar Análise'}
          </button>
        </div>
        
        {aiAnalysis ? (
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 animate-fadeIn">
            <p className="text-[10px] text-slate-600 leading-relaxed whitespace-pre-wrap font-medium">
              {aiAnalysis}
            </p>
            <button 
              onClick={() => setAiAnalysis('')}
              className="mt-3 text-[8px] font-black text-slate-400 uppercase hover:text-slate-600 transition-colors"
            >
              Limpar Análise
            </button>
          </div>
        ) : (
          <div className="py-4 text-center border-2 border-dashed border-slate-100 rounded-2xl">
            <p className="text-[9px] text-slate-400 font-bold uppercase">Clique em "Gerar Análise" para insights da frota</p>
          </div>
        )}
      </div>

      <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
        <h3 className="text-[10px] font-black text-slate-400 mb-4 uppercase tracking-widest">Evolução KM (Últimos 10)</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorKm" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF9F43" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#FF9F43" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="label" 
                axisLine={false} 
                tickLine={false} 
                tick={{fontSize: 9, fontWeight: 700, fill: '#94a3b8'}} 
              />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '10px', fontWeight: 'bold' }}
                itemStyle={{ color: '#E67E22' }}
              />
              <Area 
                type="monotone" 
                dataKey="km" 
                stroke="#FF9F43" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorKm)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <h3 className="text-[10px] font-black text-slate-400 mb-4 uppercase tracking-widest flex justify-between">
          <span>Histórico de Viagens</span>
          <span className="text-orange-500">{filteredRegistros.length} itens</span>
        </h3>
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
          {filteredRegistros.slice().reverse().map((reg) => {
            const motorista = motoristas.find(m => m.id === reg.motoristaId)?.nome || 'Motorista';
            const veiculo = veiculos.find(v => v.id === reg.veiculoId);
            const dateFormatted = reg.data.split('-').reverse().join('-');
            return (
              <div key={reg.id} className="p-4 bg-slate-50 rounded-2xl flex items-center gap-4 relative border border-transparent hover:border-slate-200 transition-all">
                <div className="w-1.5 h-full absolute left-0 top-0 bottom-0 bg-orange-500 rounded-l-2xl"></div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <p className="text-[11px] font-black text-slate-800 truncate">{motorista}</p>
                    <span className="text-[8px] font-black text-slate-300">{dateFormatted}</span>
                  </div>
                  <div className="flex justify-between items-end mt-1">
                    <p className="text-[9px] text-slate-500 font-bold">Frota {veiculo?.frota} • {veiculo?.placa}</p>
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-end">
                        <p className="text-[14px] font-black text-slate-800">+{reg.kmProdutivo}<span className="text-[7px] ml-0.5">KM</span></p>
                        <span className={`text-[6px] font-black uppercase ${reg.sincronizado ? 'text-green-500' : 'text-orange-400'}`}>
                          {reg.sincronizado ? '● Sincronizado' : '○ Pendente'}
                        </span>
                      </div>
                      <button 
                        onClick={() => handleDeleteWithPassword(reg.id)} 
                        type="button"
                        className="text-slate-300 hover:text-red-500 transition-colors p-2 active:scale-90"
                        title="Excluir Registro"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {filteredRegistros.length === 0 && (
            <div className="py-10 text-center">
              <span className="text-4xl block mb-2 opacity-20">📂</span>
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Nenhum registro encontrado</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
