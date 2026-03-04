
export enum PerfilUsuario {
  MOTORISTA = 'MOTORISTA',
  SUPERVISOR = 'SUPERVISOR',
  ADMIN = 'ADMIN'
}

export interface Usuario {
  id: string;
  login: string;
  perfil: PerfilUsuario;
}

export interface Motorista {
  id: string;
  nome: string;
  matricula: string;
}

export interface Veiculo {
  id: string;
  placa: string;
  frota: string;
  modelo: string;
}

export interface Fazenda {
  id: string;
  nome: string;
}

export interface Turmeiro {
  id: string;
  nome: string;
}

export interface Operacao {
  id: string;
  nome: string;
}

export interface RegistroKM {
  id: string;
  data: string;
  diaSemana: string;
  motoristaId: string;
  veiculoId: string;
  kmInicial?: number;
  kmFinal?: number;
  kmProdutivo?: number;
  fazendaId: string; // Destino
  origemId?: string;  // Novo campo: Origem
  turmeiroId: string;
  operacaoId: string;
  dataHoraRegistro: string;
  sincronizado: boolean;
  ultimaSincronizacao?: string;
  dispositivoId: string;
  lat?: number;
  lng?: number;
  alertaDiscrepancia?: boolean;
}

export type AppTab = 'dashboard' | 'registro' | 'cadastros' | 'arquitetura' | 'mapas';
