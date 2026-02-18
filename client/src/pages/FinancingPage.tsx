import { useState } from 'react';
import { Calculator, DollarSign, Percent, Calendar, ChevronLeft } from 'lucide-react';
import { PremiumButton } from '@/components/PremiumButton';
import { useLocation } from 'wouter';

/**
 * Design: Dark Mode Luxuoso Premium
 * - Simulador de financiamento MCMV offline
 * - Parcelas padrão: 420 meses (35 anos)
 * - Valores em formato moeda R$ brasileiro
 * - Modalidade embaixo para mostrar nome completo
 * - Teclado numérico para campos de valores
 */

interface Simulation {
  id: string;
  propertyPrice: number;
  downPayment: number;
  rate: number;
  months: number;
  monthlyPayment: number;
  totalInterest: number;
  totalAmount: number;
  modality: string;
  createdAt: string;
}

const MCMV_RULES = {
  minDownPayment: 0.05, // 5%
  maxRate: 0.07, // 7% ao ano
  minMonths: 60,
  maxMonths: 420, // 35 anos
  maxPrice: 500000, // Limite MCMV
};

// Componente de input monetário
function CurrencyInput({ 
  value, 
  onChange, 
  label,
  placeholder = "R$ 0,00",
  icon
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  placeholder?: string;
  icon?: React.ReactNode;
}) {
  const [displayValue, setDisplayValue] = useState(
    value > 0 ? formatCurrencyInput(value) : ''
  );

  function formatCurrencyInput(val: number): string {
    return new Intl.NumberFormat('pt-BR', { 
      style: 'currency', 
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val);
  }

  function parseCurrencyInput(val: string): number {
    const numbers = val.replace(/\D/g, '');
    return parseInt(numbers || '0', 10) / 100;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const numericValue = parseCurrencyInput(rawValue);
    setDisplayValue(formatCurrencyInput(numericValue));
    onChange(numericValue);
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
        {icon}
        {label}
      </label>
      <input
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg p-3 text-lg"
      />
    </div>
  );
}

export default function FinancingPage() {
  const [, navigate] = useLocation();
  const [propertyPrice, setPropertyPrice] = useState<number>(300000);
  const [downPayment, setDownPayment] = useState<number>(50000);
  const [months, setMonths] = useState<number>(420); // Padrão 420 meses
  const [modality, setModality] = useState<string>('Imóvel Pronto');
  const [simulations, setSimulations] = useState<Simulation[]>([]);

  const loanAmount = propertyPrice - downPayment;
  const monthlyRate = MCMV_RULES.maxRate / 12;
  const monthlyPayment =
    loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
  const totalAmount = monthlyPayment * months;
  const totalInterest = totalAmount - loanAmount;

  const handleSimulate = () => {
    const simulation: Simulation = {
      id: Date.now().toString(),
      propertyPrice,
      downPayment,
      rate: MCMV_RULES.maxRate * 100,
      months,
      monthlyPayment,
      totalInterest,
      totalAmount,
      modality,
      createdAt: new Date().toLocaleDateString('pt-BR'),
    };
    setSimulations([simulation, ...simulations]);
  };

  const downPaymentPercent = ((downPayment / propertyPrice) * 100).toFixed(1);
  const downPaymentValid = downPayment >= propertyPrice * MCMV_RULES.minDownPayment;
  const priceValid = propertyPrice <= MCMV_RULES.maxPrice;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/')}
              className="p-2 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 transition-colors"
            >
              <ChevronLeft className="h-5 w-5 text-white" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-white">Simulador MCMV</h1>
              <p className="text-xs text-slate-400">Financiamento 100% offline</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Simulator Card */}
        <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          
          {/* Valor do Imóvel */}
          <CurrencyInput
            label="Valor do Imóvel"
            value={propertyPrice}
            onChange={setPropertyPrice}
            icon={<DollarSign size={16} className="text-emerald-400" />}
          />
          {!priceValid && (
            <p className="text-xs text-orange-400">Acima do limite MCMV ({formatCurrency(MCMV_RULES.maxPrice)})</p>
          )}

          {/* Entrada */}
          <CurrencyInput
            label={`Entrada (${downPaymentPercent}%)`}
            value={downPayment}
            onChange={setDownPayment}
            icon={<Percent size={16} className="text-emerald-400" />}
          />
          {!downPaymentValid && (
            <p className="text-xs text-orange-400">Mínimo de {(MCMV_RULES.minDownPayment * 100).toFixed(0)}%</p>
          )}

          {/* Valor a Financiar */}
          <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-2">
            <p className="text-xs text-slate-400">Valor a Financiar</p>
            <p className="text-2xl font-bold text-emerald-400">
              {formatCurrency(loanAmount)}
            </p>
          </div>

          {/* Prazo - Parcelas */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Calendar size={16} className="text-emerald-400" />
              Prazo ({months} meses / {(months / 12).toFixed(1)} anos)
            </label>
            <input
              type="range"
              min={MCMV_RULES.minMonths}
              max={MCMV_RULES.maxMonths}
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-xs text-slate-400">
              <span>{MCMV_RULES.minMonths} meses</span>
              <span>{MCMV_RULES.maxMonths} meses</span>
            </div>
            {/* Input numérico para parcelas */}
            <div className="mt-2">
              <label className="text-xs text-slate-400">Ou digite o número de parcelas:</label>
              <input
                type="number"
                inputMode="numeric"
                value={months}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= MCMV_RULES.minMonths && val <= MCMV_RULES.maxMonths) {
                    setMonths(val);
                  }
                }}
                className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg p-2 mt-1"
                placeholder="420"
              />
            </div>
          </div>

          {/* Taxa de Juros */}
          <div className="rounded-lg bg-orange-500/10 border border-orange-500/30 p-4 space-y-2">
            <p className="text-xs text-slate-400">Taxa de Juros (MCMV)</p>
            <p className="text-xl font-bold text-orange-400">{(MCMV_RULES.maxRate * 100).toFixed(2)}% a.a.</p>
          </div>

          {/* Modalidade - Por último para mostrar nome completo */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Modalidade</label>
            <select
              value={modality}
              onChange={(e) => setModality(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg p-3"
            >
              <option value="Imóvel Pronto">Imóvel Pronto</option>
              <option value="Aquisição de Terreno e Construção">Aquisição de Terreno e Construção</option>
              <option value="Aquisição de Terreno">Aquisição de Terreno</option>
              <option value="Construção em Terreno Próprio">Construção em Terreno Próprio</option>
            </select>
          </div>

          {/* Simulate Button */}
          <PremiumButton
            onClick={handleSimulate}
            disabled={!downPaymentValid || !priceValid}
            icon={Calculator}
            variant="accent"
            fullWidth
            size="lg"
          >
            Simular Financiamento
          </PremiumButton>
        </div>

        {/* Results */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-4 space-y-2 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <p className="text-xs text-slate-400">Parcela Mensal</p>
            <p className="text-xl font-bold text-white">
              {formatCurrency(monthlyPayment)}
            </p>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-4 space-y-2 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <p className="text-xs text-slate-400">Total de Juros</p>
            <p className="text-xl font-bold text-orange-400">
              {formatCurrency(totalInterest)}
            </p>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-4 space-y-2 col-span-2 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <p className="text-xs text-slate-400">Valor Total a Pagar</p>
            <p className="text-2xl font-bold text-emerald-400">
              {formatCurrency(totalAmount)}
            </p>
          </div>
        </div>

        {/* History */}
        {simulations.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-white">Histórico de Simulações</h2>
            <div className="space-y-2">
              {simulations.map((sim) => (
                <div
                  key={sim.id}
                  className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-4 space-y-2 shadow-[0_4px_20px_rgba(0,0,0,0.3)]"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white">
                        {formatCurrency(sim.propertyPrice)}
                      </p>
                      <p className="text-xs text-slate-400">{sim.modality} • {sim.createdAt}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-400">
                        {formatCurrency(sim.monthlyPayment)}/mês
                      </p>
                      <p className="text-xs text-slate-400">{sim.months} meses</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="rounded-xl bg-gradient-to-br from-emerald-900/30 to-emerald-800/30 border border-emerald-500/30 p-4 space-y-2">
          <p className="text-sm font-bold text-emerald-400">ℹ️ Informações MCMV</p>
          <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
            <li>Programa voltado para imóveis até {formatCurrency(MCMV_RULES.maxPrice)}</li>
            <li>Taxa fixa de {(MCMV_RULES.maxRate * 100).toFixed(2)}% ao ano</li>
            <li>Entrada mínima de {(MCMV_RULES.minDownPayment * 100).toFixed(0)}%</li>
            <li>Prazo de até {MCMV_RULES.maxMonths} meses (35 anos)</li>
            <li>Cálculos 100% offline - nenhum dado é enviado</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
