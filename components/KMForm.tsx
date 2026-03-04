
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { RegistroKM, Motorista, Veiculo, Fazenda, Turmeiro, Operacao } from '../types';
import { DIAS_SEMANA } from '../constants';

interface KMFormProps {
  onSave: (registro: RegistroKM) => void;
  motoristas: Motorista[];
  veiculos: Veiculo[];
  fazendas: Fazenda[];
  turmeiros: Turmeiro[];
  operacoes: Operacao[];
  getLastKm: (veiculoId: string) => number | undefined;
}

const KMForm: React.FC<KMFormProps> = ({ onSave, motoristas, veiculos, fazendas, turmeiros, operacoes, getLastKm }) => {
  const [date] = useState(new Date());
  const [loadingGPS, setLoadingGPS] = useState(false);
  
  const [formData, setFormData] = useState<Partial<RegistroKM>>({
    data: date.toISOString().split('T')[0],
    diaSemana: DIAS_SEMANA[date.getDay()],
    motoristaId: '',
    veiculoId: '',
    fazendaId: '',
    origemId: '',
    turmeiroId: '',
    operacaoId: '',
    kmInicial: undefined,
    kmFinal: undefined,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (name: string, value: any) => {
    // Impedir pontos e vírgulas em campos de KM
    if (name.includes('km')) {
      value = value.toString().replace(/[.,]/g, '');
    }

    setFormData(prev => {
      const newState = { 
        ...prev, 
        [name]: name.includes('km') ? (value === '' ? undefined : Number(value)) : value 
      };

      // Auto-preenchimento do KM Inicial ao selecionar veículo (opcional, motorista pode mudar)
      if (name === 'veiculoId' && value) {
        const lastKm = getLastKm(value);
        if (lastKm !== undefined) {
          newState.kmInicial = lastKm;
        }
      }

      return newState;
    });
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleDateChange = (newDate: string) => {
    if (!newDate) return;
    // Criar data sem problemas de fuso horário local
    const [year, month, day] = newDate.split('-').map(Number);
    const d = new Date(year, month - 1, day);
    
    setFormData(prev => ({
      ...prev,
      data: newDate,
      diaSemana: DIAS_SEMANA[d.getDay()]
    }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.motoristaId) newErrors.motoristaId = 'Selecione o motorista';
    if (!formData.veiculoId) newErrors.veiculoId = 'Selecione o veículo';
    if (!formData.operacaoId) newErrors.operacaoId = 'Selecione a operação';

    const lastKm = formData.veiculoId ? getLastKm(formData.veiculoId) : undefined;

    if (formData.kmInicial === undefined || formData.kmInicial < 0) newErrors.kmInicial = 'Obrigatório';
    if (formData.kmFinal === undefined || formData.kmFinal <= 0) newErrors.kmFinal = 'Obrigatório';

    if (lastKm !== undefined && formData.kmInicial !== undefined && formData.kmInicial < lastKm) {
      newErrors.kmInicial = `Mínimo: ${lastKm}`;
    }

    if (formData.kmInicial !== undefined && formData.kmFinal !== undefined && formData.kmFinal <= formData.kmInicial) {
      newErrors.kmFinal = 'Deve ser maior que inicial';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setLoadingGPS(true);
      
      const saveData = (lat?: number, lng?: number) => {
        const produtivo = (formData.kmFinal && formData.kmInicial !== undefined) ? (formData.kmFinal - formData.kmInicial) : 0;
        
        // Ajuste robusto para horário de Brasília (UTC-3)
        const now = new Date();
        const offset = -3; // Brasília
        const brDate = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + (offset * 3600000));
        
        const pad = (n: number) => n.toString().padStart(2, '0');
        const brTimeStr = `${brDate.getFullYear()}-${pad(brDate.getMonth() + 1)}-${pad(brDate.getDate())} ${pad(brDate.getHours())}:${pad(brDate.getMinutes())}:${pad(brDate.getSeconds())}`;

        onSave({
          ...formData,
          id: Math.random().toString(36).substr(2, 9),
          kmProdutivo: produtivo,
          dataHoraRegistro: brTimeStr,
          lat,
          lng,
          sincronizado: false,
          dispositivoId: 'UNI-MOBILE'
        } as RegistroKM);
        setLoadingGPS(false);
      };

      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => saveData(pos.coords.latitude, pos.coords.longitude),
          () => saveData(),
          { timeout: 5000 }
        );
      } else {
        saveData();
      }
    }
  };

  const kmProdutivo = (formData.kmFinal && formData.kmInicial !== undefined) ? (formData.kmFinal - formData.kmInicial) : 0;
  const lastKmAvailable = formData.veiculoId ? getLastKm(formData.veiculoId) : undefined;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 animate-fadeIn pb-10">
      <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-6">
          <div className="flex flex-col flex-1 mr-4">
            <label className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1 ml-1">Data do Lançamento</label>
            <input 
              type="date" 
              value={formData.data}
              onChange={(e) => handleDateChange(e.target.value)}
              className="text-lg font-black text-slate-800 leading-tight bg-slate-50 border-none rounded-xl p-1 px-2 outline-none focus:bg-orange-50 transition-colors w-full"
            />
          </div>
          <div className="bg-orange-500 text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm h-fit shrink-0">
            {formData.diaSemana}
          </div>
        </div>

        <div className="space-y-4">
          <SearchableSelect 
            label="Motorista" 
            value={formData.motoristaId || ''} 
            onChange={(val: string) => handleInputChange('motoristaId', val)}
            options={motoristas.map(m => ({ value: m.id, label: m.nome }))}
            error={errors.motoristaId}
            placeholder="Buscar motorista..."
          />

          <SearchableSelect 
            label="Veículo / Frota" 
            value={formData.veiculoId || ''} 
            onChange={(val: string) => handleInputChange('veiculoId', val)}
            options={veiculos.map(v => ({ value: v.id, label: `${v.frota} - ${v.placa}` }))}
            error={errors.veiculoId}
            placeholder="Buscar frota ou placa..."
          />

          <SearchableSelect 
            label="Operação" 
            value={formData.operacaoId || ''} 
            onChange={(val: string) => handleInputChange('operacaoId', val)}
            options={operacoes.map(o => ({ value: o.id, label: o.nome }))}
            error={errors.operacaoId}
          />
          
          <div className="grid grid-cols-2 gap-3">
             <SearchableSelect 
              label="Origem" 
              value={formData.origemId || ''} 
              onChange={(val: string) => handleInputChange('origemId', val)} 
              options={fazendas.map(f => ({ value: f.id, label: f.nome }))} 
              allowCustom={true}
              placeholder="Digite ou selecione..."
             />
             <SearchableSelect 
              label="Destino" 
              value={formData.fazendaId || ''} 
              onChange={(val: string) => handleInputChange('fazendaId', val)} 
              options={fazendas.map(f => ({ value: f.id, label: f.nome }))} 
              allowCustom={true}
              placeholder="Digite ou selecione..."
             />
          </div>

          <SearchableSelect 
            label="Turmeiro" 
            value={formData.turmeiroId || ''} 
            onChange={(val: string) => handleInputChange('turmeiroId', val)} 
            options={turmeiros.map(t => ({ value: t.id, label: t.nome }))} 
            allowCustom={true}
            placeholder="Digite ou selecione..."
          />
        </div>
      </div>

      <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
        <h3 className="text-[10px] font-black text-slate-400 mb-5 uppercase tracking-widest flex items-center gap-2">
          🔢 Quilometragem
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <InputField 
              label="KM Inicial" 
              name="kmInicial" 
              type="number" 
              value={formData.kmInicial ?? ''} 
              onChange={(e: any) => handleInputChange('kmInicial', e.target.value)} 
              error={errors.kmInicial} 
              placeholder="0" 
            />
            {lastKmAvailable !== undefined && (
              <button
                type="button"
                onClick={() => handleInputChange('kmInicial', lastKmAvailable)}
                className="absolute -bottom-6 left-0 right-0 text-[8px] font-black text-orange-500 uppercase tracking-tighter hover:text-orange-600 transition-colors"
              >
                Usar Último: {lastKmAvailable}
              </button>
            )}
          </div>
          <InputField label="KM Final" name="kmFinal" type="number" value={formData.kmFinal ?? ''} onChange={(e: any) => handleInputChange('kmFinal', e.target.value)} error={errors.kmFinal} placeholder="0" />
        </div>

        <div className={`mt-8 p-5 rounded-2xl transition-all border-2 ${kmProdutivo > 0 ? 'bg-orange-50 border-orange-200' : 'bg-slate-50 border-slate-100'}`}>
          <div className="flex justify-between items-center">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">KM Produtivo</span>
            <span className="text-2xl font-black text-slate-800">{kmProdutivo} <span className="text-xs font-bold text-slate-400 uppercase">km</span></span>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loadingGPS}
        className={`w-full py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg active:scale-95 transition-all ${loadingGPS ? 'bg-slate-400' : 'bg-slate-800 text-white'}`}
      >
        {loadingGPS ? 'Capturando Localização...' : 'Gravar Registro de KM'}
      </button>
    </form>
  );
};

const SearchableSelect = ({ label, value, onChange, options, error, placeholder, allowCustom }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt: any) => opt.value === value);

  useEffect(() => {
    if (selectedOption) {
      setInputValue(selectedOption.label);
    } else if (allowCustom && value) {
      setInputValue(value);
    } else if (!value) {
      setInputValue('');
    }
  }, [value, selectedOption, allowCustom]);

  const filteredOptions = useMemo(() => 
    options.filter((opt: any) => 
      opt.label.toLowerCase().includes(inputValue.toLowerCase())
    ), [options, inputValue]
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputBlur = () => {
    // Delay para permitir que o clique na opção seja registrado antes do fechamento
    setTimeout(() => {
      if (allowCustom && inputValue && !selectedOption) {
        onChange(inputValue);
      }
      setIsOpen(false);
    }, 250);
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <label className="block text-[9px] font-black text-slate-400 uppercase mb-1.5 ml-1">{label}</label>
      <div className="relative">
        <input 
          type="text"
          value={inputValue}
          onFocus={() => setIsOpen(true)}
          onBlur={handleInputBlur}
          onChange={(e) => {
            const val = e.target.value;
            setInputValue(val);
            setIsOpen(true);
            if (allowCustom) onChange(val);
          }}
          placeholder={placeholder || "Selecione..."}
          className={`w-full p-3.5 bg-slate-50 rounded-2xl border-2 text-[11px] font-bold outline-none transition-all ${error ? 'border-red-200 text-red-500' : 'border-slate-50 focus:border-orange-500'}`}
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[8px] text-slate-300 pointer-events-none">
          {isOpen ? '▲' : '▼'}
        </span>
      </div>

      {isOpen && filteredOptions.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden animate-fadeIn">
          <div className="max-h-48 overflow-y-auto">
            {filteredOptions.map((opt: any) => (
              <div 
                key={opt.value} 
                onMouseDown={() => {
                  onChange(opt.value);
                  setInputValue(opt.label);
                  setIsOpen(false);
                }}
                className={`p-3 text-[10px] font-bold cursor-pointer transition-colors ${value === opt.value ? 'bg-orange-50 text-orange-600' : 'hover:bg-slate-50 text-slate-600'}`}
              >
                {opt.label}
              </div>
            ))}
          </div>
        </div>
      )}
      {error && <p className="text-red-500 text-[8px] mt-1 font-bold italic ml-1">{error}</p>}
    </div>
  );
};

const InputField = ({ label, name, type, value, onChange, error, placeholder, className }: any) => (
  <div>
    <label className="block text-[9px] font-black text-slate-400 uppercase mb-1.5 ml-1">{label}</label>
    <input
      name={name} 
      type={type} 
      value={value} 
      onChange={onChange} 
      onKeyDown={(e) => {
        if (name.includes('km') && (e.key === '.' || e.key === ',')) {
          e.preventDefault();
        }
      }}
      placeholder={placeholder}
      className={`w-full p-4 bg-slate-50 rounded-2xl border-2 text-center text-lg font-black outline-none transition-all ${error ? 'border-red-200 text-red-500' : 'border-slate-50 focus:border-orange-500'} ${className || ''}`}
    />
    {error && <p className="text-red-500 text-[8px] mt-1 font-bold italic text-center">{error}</p>}
  </div>
);

export default KMForm;
