
import { Motorista, Veiculo, Fazenda, Turmeiro, Usuario, PerfilUsuario } from './types';

export const COLORS = {
  primary: '#2C3E50', // Azul Petróleo Corporativo
  secondary: '#E67E22', // Laranja Cenoura
  accent: '#3498DB', // Azul Claro
  background: '#F4F7F6',
  white: '#FFFFFF',
  success: '#27AE60',
  danger: '#C0392B',
  brandGradient: 'linear-gradient(135deg, #2C3E50 0%, #34495E 100%)'
};

// Fix: Removido a propriedade 'ativo' que não existe na interface Motorista (types.ts)
export const MOCK_MOTORISTAS: Motorista[] = [
  { id: '1', nome: 'João Silva', matricula: 'M1001' },
  { id: '2', nome: 'Maria Oliveira', matricula: 'M1002' },
  { id: '3', nome: 'Carlos Souza', matricula: 'M1003' }
];

// Fix: Removido a propriedade 'ativo' que não existe na interface Veiculo (types.ts)
export const MOCK_VEICULOS: Veiculo[] = [
  { id: '1', placa: 'ABC-1234', frota: '001', modelo: 'Mercedes-Benz O500' },
  { id: '2', placa: 'XYZ-5678', frota: '015', modelo: 'Volvo B340R' },
  { id: '3', placa: 'KJG-9900', frota: '042', modelo: 'Scania K310' }
];

export const MOCK_FAZENDAS: Fazenda[] = [
  { id: '1', nome: 'Fazenda Santa Maria' },
  { id: '2', nome: 'Unidade Agro-Industrial Norte' },
  { id: '3', nome: 'Polo Logístico Sul' }
];

export const MOCK_TURMEIROS: Turmeiro[] = [
  { id: '1', nome: 'Roberto Alves' },
  { id: '2', nome: 'Sônia Pereira' }
];

export const MOCK_USUARIOS: Usuario[] = [
  { id: '1', login: 'admin', perfil: PerfilUsuario.ADMIN },
  { id: '2', login: 'supervisor1', perfil: PerfilUsuario.SUPERVISOR },
  { id: '3', login: 'motorista1', perfil: PerfilUsuario.MOTORISTA }
];

export const DIAS_SEMANA = [
  'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'
];
