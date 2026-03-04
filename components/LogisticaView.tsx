
import React, { useMemo } from 'react';
import { RegistroKM, Fazenda, Motorista } from '../types';

interface LogisticaViewProps {
  registros: RegistroKM[];
  fazendas: Fazenda[];
  motoristas: Motorista[];
}

const LogisticaView: React.FC<LogisticaViewProps> = ({ registros, fazendas, motoristas }) => {
  const openInMap = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  };

  // Calcula médias de KM por rota para identificar discrepâncias reais
  const routeStats = useMemo(() => {
    const stats: Record<string, { total: number, count: number }> = {};
    registros.forEach(r => {
      if (r.origemId && r.fazendaId && r.kmProdutivo) {
        const key = `${r.origemId}-${r.fazendaId}`;
        if (!stats[key]) stats[key] = { total: 0, count: 0 };
        stats[key].total += r.kmProdutivo;
        stats[key].count += 1;
      }
    });
    return stats;
  }, [registros]);

  return (
    <div className="space-y-6 animate-fadeIn pb-20">
      <div className="bg-slate-800 p-6 rounded-3xl shadow-lg text-white border-b-4 border-orange-500 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full -mr-12 -mt-12"></div>
        <h3 className="text-xs font-black uppercase tracking-widest text-orange-400 mb-1">Monitoramento de Rotas</h3>
        <p className="text-[9px] opacity-70 uppercase font-bold">Verificação de KM vs. Trajeto Geográfico em tempo real.</p>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Últimas Movimentações</h4>
        <div className="space-y-4">
          {registros.slice(0, 15).map(reg => {
            const motorista = motoristas.find(m => m.id === reg.motoristaId)?.nome || 'N/A';
            const origem = fazendas.find(f => f.id === reg.origemId)?.nome || reg.origemId || 'Não informada';
            const destino = fazendas.find(f => f.id === reg.fazendaId)?.nome || reg.fazendaId || 'N/A';
            
            // Lógica de alerta baseada na média da rota (+30% de variação)
            const routeKey = `${reg.origemId}-${reg.fazendaId}`;
            const avg = routeStats[routeKey] ? (routeStats[routeKey].total / routeStats[routeKey].count) : 0;
            const alert = reg.kmProdutivo && avg > 0 && reg.kmProdutivo > (avg * 1.3);

            return (
              <div key={reg.id} className={`p-4 rounded-2xl border-l-4 transition-all ${alert ? 'bg-red-50 border-red-400' : 'bg-slate-50 border-orange-400'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-800 uppercase">{motorista}</span>
                    <span className="text-[8px] font-bold text-slate-400">{reg.dataHoraRegistro}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[12px] font-black text-slate-800">+{reg.kmProdutivo} KM</span>
                    {alert && <span className="block text-[7px] font-black text-red-600 uppercase mt-0.5">⚠️ ALERTA: Rota Desviada</span>}
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-3">
                   <div className="flex flex-col items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                      <div className="w-[1px] h-4 border-l border-dashed border-slate-300"></div>
                      <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                   </div>
                   <div className="flex-1 space-y-2">
                      <div className="flex justify-between">
                         <span className="text-[8px] font-black text-slate-400 uppercase">SAÍDA:</span>
                         <span className="text-[8px] font-bold text-slate-700 truncate">{origem}</span>
                      </div>
                      <div className="flex justify-between">
                         <span className="text-[8px] font-black text-slate-400 uppercase">DESTINO:</span>
                         <span className="text-[8px] font-bold text-slate-700 truncate">{destino}</span>
                      </div>
                   </div>
                </div>

                {reg.lat && reg.lng && (
                  <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs">🛰️</span>
                      <span className="text-[7px] font-black text-slate-400 uppercase">GPS: {reg.lat.toFixed(4)}, {reg.lng.toFixed(4)}</span>
                    </div>
                    <button 
                      onClick={() => openInMap(reg.lat!, reg.lng!)}
                      className="text-[8px] font-black text-orange-500 uppercase underline hover:text-orange-600 transition-colors"
                    >
                      Ver no Mapa
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          {registros.length === 0 && (
            <div className="py-10 text-center text-slate-400 text-[10px] font-bold uppercase">Nenhuma movimentação registrada</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LogisticaView;
