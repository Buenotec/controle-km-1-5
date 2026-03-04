
import React, { useState } from 'react';
import { getArchitecturalAdvice } from '../services/geminiService';

interface ArchitectureViewProps {
  passwords?: { projeto: string; logistica: string };
  setPasswords?: (p: { projeto: string; logistica: string }) => void;
}

const ArchitectureView: React.FC<ArchitectureViewProps> = ({ passwords, setPasswords }) => {
  const [advice, setAdvice] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const loadAdvice = async (topic: string) => {
    setLoading(true);
    const result = await getArchitecturalAdvice(topic);
    setAdvice(result || 'Não foi possível obter o conselho.');
    setLoading(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100 shadow-sm">
        <h3 className="text-xs font-black text-orange-800 uppercase tracking-widest mb-4 flex items-center gap-2">
          🚀 Configuração de Service Account
        </h3>
        
        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="w-5 h-5 rounded-full bg-orange-200 flex items-center justify-center text-[10px] font-black text-orange-800 shrink-0">1</div>
            <div>
              <p className="text-[10px] font-black text-orange-900 uppercase">Google Service Key</p>
              <p className="text-[9px] text-orange-700 leading-tight">No Netlify, adicione <code>GOOGLE_SERVICE_KEY</code> com o JSON completo da chave (Service Account).</p>
            </div>
          </div>
          
          <div className="flex gap-3">
            <div className="w-5 h-5 rounded-full bg-orange-200 flex items-center justify-center text-[10px] font-black text-orange-800 shrink-0">2</div>
            <div>
              <p className="text-[10px] font-black text-orange-900 uppercase">Acesso à Planilha</p>
              <p className="text-[9px] text-orange-700 leading-tight">Compartilhe sua planilha com o e-mail da Service Account (ex: <code>km-service@project.iam.gserviceaccount.com</code>) com permissão de Editor.</p>
            </div>
          </div>

           <div className="flex gap-3">
            <div className="w-5 h-5 rounded-full bg-orange-200 flex items-center justify-center text-[10px] font-black text-orange-800 shrink-0">3</div>
            <div>
              <p className="text-[10px] font-black text-orange-900 uppercase">Planilha ID</p>
              <p className="text-[9px] text-orange-700 leading-tight">Adicione <code>SPREADSHEET_ID</code> nas variáveis do Netlify.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#2C3E50] text-white p-6 rounded-3xl shadow-lg border-b-4 border-orange-500">
        <h2 className="text-xl font-bold mb-2">Arquitetura Serverless</h2>
        <p className="text-sm opacity-80 mb-4">Segurança aprimorada eliminando login no cliente.</p>
        
        <div className="grid grid-cols-1 gap-3">
          <div className="bg-white/10 p-3 rounded-xl border border-white/20">
            <h4 className="font-bold text-orange-400 text-sm">Proxy via Netlify Functions</h4>
            <p className="text-[11px] opacity-70">O frontend não tem mais credenciais. Ele fala com as funções que autenticam de forma segura no backend.</p>
          </div>
        </div>
      </div>

      {passwords && setPasswords && (
        <div className="bg-white p-6 rounded-3xl border-2 border-orange-100 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-4 text-center">🔑 Segurança Local</span>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-[8px] font-black text-slate-400 uppercase ml-1">Senha Projeto</label>
              <input 
                type="text" 
                value={passwords.projeto} 
                onChange={e => setPasswords({...passwords, projeto: e.target.value})} 
                className="w-full p-3 bg-slate-50 rounded-xl text-xs font-black text-center border border-slate-100 focus:border-orange-500 outline-none" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[8px] font-black text-slate-400 uppercase ml-1">Senha Logística</label>
              <input 
                type="text" 
                value={passwords.logistica} 
                onChange={e => setPasswords({...passwords, logistica: e.target.value})} 
                className="w-full p-3 bg-slate-50 rounded-xl text-xs font-black text-center border border-slate-100 focus:border-orange-500 outline-none" 
              />
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => loadAdvice('Vantagens de Service Account sobre OAuth em apps corporativos')}
        className="w-full bg-slate-800 py-4 rounded-2xl text-[10px] font-black uppercase text-white shadow-lg active:scale-95 transition-all"
      >
        {loading ? 'Consultando Arquiteto...' : '💡 Ver Insights Técnicos'}
      </button>

      {advice && (
        <div className="p-5 bg-white rounded-3xl border border-slate-100 text-xs leading-relaxed text-slate-600 whitespace-pre-wrap font-medium shadow-inner">
          {advice}
        </div>
      )}
    </div>
  );
};

export default ArchitectureView;
