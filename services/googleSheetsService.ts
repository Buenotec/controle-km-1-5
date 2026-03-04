import { RegistroKM, Motorista, Veiculo, Operacao, Fazenda, Turmeiro } from '../types';

/**
 * Determina a URL base para as funções.
 * Usamos URLs relativas para que funcione tanto no Netlify quanto no servidor local Express.
 */
const BASE_URL = "";

/**
 * Função utilitária centralizada para chamadas de API.
 */
const callApi = async (fn: string, params: Record<string, string> = {}, options: RequestInit = {}) => {
  const query = new URLSearchParams(params).toString();
  const url = `/.netlify/functions/${fn}${query ? `?${query}` : ''}`;
  
  const response = await fetch(url, options);
  if (!response.ok) {
    const text = await response.text();
    let errorMsg = `Erro na API (${fn}): ${response.status}`;
    try {
      const errorData = JSON.parse(text);
      if (errorData.error) errorMsg += ` - ${errorData.error}`;
    } catch (e) {
      errorMsg += ` - ${text.substring(0, 100)}`;
    }
    console.error("Detalhes do erro da API:", errorMsg);
    throw new Error(errorMsg);
  }
  return response.json();
};

export const googleSheetsService = {
  saveCatalog: async (catalog: any): Promise<void> => {
    try {
      const res = await callApi('salvarCatalogo', {}, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ catalog })
      });
      if (!res.success) throw new Error(res.error || 'Erro desconhecido');
    } catch (e) {
      console.error("Erro ao salvar catálogo:", e);
      throw e;
    }
  },

  loadCatalog: async (): Promise<any | null> => {
    try {
      const data = await callApi('obterDados', { tipo: 'catalog' });
      if (data?.values?.[0]?.[0]) {
        return JSON.parse(data.values[0][0]);
      }
      return null;
    } catch (e) {
      console.error("Erro ao carregar catálogo:", e);
      return null;
    }
  },

  loadRegistrosFromCloud: async (motoristas: Motorista[], veiculos: Veiculo[], operacoes: Operacao[]): Promise<RegistroKM[]> => {
    try {
      const data = await callApi('obterDados', { tipo: 'history' });
      if (!data?.values || data.values.length === 0) return [];
      
      // Filtrar cabeçalho e linhas vazias
      const rows = data.values.filter((row: any[]) => row[0] && row[0] !== 'ID' && row[0] !== 'id');

      return rows.map((row: any[]) => {
        const motoristaId = motoristas.find(m => m.nome === row[2])?.id || row[2];
        const veiculoId = veiculos.find(v => v.frota === row[3])?.id || row[3];
        const operacaoId = operacoes.find(o => o.nome === row[8])?.id || row[8];
        const internalDate = row[1]?.includes('-') ? row[1].split('-').reverse().join('-') : row[1];

        const kmInicial = Number(row[5]);
        const kmFinal = Number(row[6]);
        const kmProdutivo = Number(row[7]);

        return {
          id: row[0],
          data: internalDate,
          motoristaId,
          veiculoId,
          kmInicial: isNaN(kmInicial) ? 0 : kmInicial,
          kmFinal: isNaN(kmFinal) ? 0 : kmFinal,
          kmProdutivo: isNaN(kmProdutivo) ? 0 : kmProdutivo,
          operacaoId,
          dispositivoId: row[9] || 'N/A',
          dataHoraRegistro: row[10] || '',
          turmeiroId: row[11] || '',
          fazendaId: row[12] || '', 
          lat: row[13] ? Number(row[13]) : undefined,
          lng: row[14] ? Number(row[14]) : undefined,
          sincronizado: true
        } as RegistroKM;
      });
    } catch (e) {
      console.error("Erro ao carregar histórico:", e);
      return [];
    }
  },

  syncToCloud: async (registros: RegistroKM[], motoristas: any[], veiculos: any[], operacoes: any[], fazendas: any[], turmeiros: any[]): Promise<string[]> => {
    const pendentes = registros.filter(r => !r.sincronizado);
    if (pendentes.length === 0) return [];
    
    const values = pendentes.map(reg => {
      const motorista = motoristas.find(m => m.id === reg.motoristaId)?.nome || 'N/A';
      const veiculo = veiculos.find(v => v.id === reg.veiculoId);
      const operacao = operacoes.find(o => o.id === reg.operacaoId)?.nome || 'N/A';
      const turmeiro = turmeiros.find(t => t.id === reg.turmeiroId)?.nome || reg.turmeiroId || 'N/A';
      const destino = fazendas.find(f => f.id === reg.fazendaId)?.nome || reg.fazendaId || 'N/A';
      const origem = fazendas.find(f => f.id === reg.origemId)?.nome || reg.origemId || 'N/A';
      
      return [
        reg.id, reg.dataHoraRegistro, motorista, veiculo?.frota || 'N/A',
        veiculo?.placa || 'N/A', reg.kmInicial, reg.kmFinal, reg.kmProdutivo,
        operacao, reg.dispositivoId, reg.dataHoraRegistro, turmeiro,
        `${origem} -> ${destino}`, reg.lat || '', reg.lng || ''
      ];
    });

    try {
      const res = await callApi('salvarKm', {}, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ values })
      });
      if (!res.success) throw new Error(res.error || 'Erro no sync');
      return pendentes.map(p => p.id);
    } catch (e) { 
      console.error("Erro no sync:", e);
      throw e; 
    }
  }
};