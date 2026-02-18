import { useState } from 'react';
import { TrendingUp, DollarSign, Users, Target, ChevronLeft, Percent, Home, Building } from 'lucide-react';
import { PremiumButton } from '@/components/PremiumButton';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { PropertySkeletonList } from '@/components/PropertySkeleton';

/**
 * Dashboard de Metas e Comissões - VGV
 * - Lista clientes com valores de imóveis preenchidos
 * - Mostra valor terreno, valor casa, comissão terreno, comissão casa
 * - Somatório de cada coluna na parte inferior
 */

export default function DashboardVGV() {
  const [, navigate] = useLocation();
  const { data: vgvData, isLoading } = trpc.leads.getVGV.useQuery();

  const formatCurrency = (value: number | null) => {
    if (!value) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const formatCurrencyShort = (value: number) => {
    if (value >= 1000000) {
      return `R$ ${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `R$ ${(value / 1000).toFixed(0)}K`;
    }
    return formatCurrency(value);
  };

  const purchaseTypeLabels: Record<string, string> = {
    imovel_pronto: 'Imóvel Pronto',
    terreno_construcao: 'Terreno + Construção',
    terreno: 'Terreno',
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
              <h1 className="text-xl font-bold text-white">Dashboard VGV</h1>
              <p className="text-xs text-slate-400">Volume Geral de Vendas</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {/* Cards de Resumo */}
        {vgvData && (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-gradient-to-br from-emerald-900/50 via-emerald-800/30 to-slate-800 border border-emerald-500/30 p-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <div className="flex items-center gap-2 mb-2">
                <Building size={20} className="text-emerald-400" />
                <span className="text-sm text-slate-400">VGV Total</span>
              </div>
              <p className="text-2xl font-bold text-emerald-400">
                {formatCurrencyShort(vgvData.totals.totalVGV)}
              </p>
            </div>
            <div className="rounded-xl bg-gradient-to-br from-amber-900/50 via-amber-800/30 to-slate-800 border border-amber-500/30 p-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <div className="flex items-center gap-2 mb-2">
                <Percent size={20} className="text-amber-400" />
                <span className="text-sm text-slate-400">Comissão Total</span>
              </div>
              <p className="text-2xl font-bold text-amber-400">
                {formatCurrencyShort(vgvData.totals.totalCommission)}
              </p>
            </div>
            <div className="rounded-xl bg-gradient-to-br from-blue-900/50 via-blue-800/30 to-slate-800 border border-blue-500/30 p-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <div className="flex items-center gap-2 mb-2">
                <Home size={20} className="text-blue-400" />
                <span className="text-sm text-slate-400">Total Terrenos</span>
              </div>
              <p className="text-xl font-bold text-blue-400">
                {formatCurrencyShort(vgvData.totals.totalLandValue)}
              </p>
              <p className="text-xs text-slate-500">
                Comissão: {formatCurrency(vgvData.totals.totalLandCommission)}
              </p>
            </div>
            <div className="rounded-xl bg-gradient-to-br from-purple-900/50 via-purple-800/30 to-slate-800 border border-purple-500/30 p-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <div className="flex items-center gap-2 mb-2">
                <Building size={20} className="text-purple-400" />
                <span className="text-sm text-slate-400">Total Casas</span>
              </div>
              <p className="text-xl font-bold text-purple-400">
                {formatCurrencyShort(vgvData.totals.totalHouseValue)}
              </p>
              <p className="text-xs text-slate-500">
                Comissão: {formatCurrency(vgvData.totals.totalHouseCommission)}
              </p>
            </div>
          </div>
        )}

        {/* Lista de Clientes com Valores */}
        <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 shadow-[0_4px_20px_rgba(0,0,0,0.3)] overflow-hidden">
          <div className="p-4 border-b border-slate-600/30">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Users size={20} className="text-emerald-400" />
              Clientes com Vendas
            </h2>
          </div>

          {isLoading ? (
            <div className="p-4">
              <PropertySkeletonList count={3} />
            </div>
          ) : vgvData && vgvData.clients.length > 0 ? (
            <>
              {/* Cabeçalho da tabela */}
              <div className="hidden md:grid grid-cols-7 gap-2 p-3 bg-slate-900/50 text-xs text-slate-400 font-medium">
                <div>Cliente</div>
                <div className="text-right">Valor Terreno</div>
                <div className="text-right">Valor Casa</div>
                <div className="text-center">% Com.</div>
                <div className="text-right">Com. Terreno</div>
                <div className="text-right">Com. Casa</div>
                <div className="text-right">Total Com.</div>
              </div>

              {/* Lista de clientes */}
              <div className="divide-y divide-slate-600/30">
                {vgvData.clients.map((client) => (
                  <div key={client.id} className="p-4 hover:bg-slate-700/30 transition-colors">
                    {/* Mobile */}
                    <div className="md:hidden space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{client.name}</span>
                        {client.purchaseType && (
                          <span className="px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs border border-emerald-500/30">
                            {purchaseTypeLabels[client.purchaseType] || client.purchaseType}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-slate-400 text-xs">Terreno</span>
                          <p className="text-white">{formatCurrency(client.landValue)}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 text-xs">Casa</span>
                          <p className="text-white">{formatCurrency(client.houseValue)}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 text-xs">Com. Terreno</span>
                          <p className="text-emerald-400">{formatCurrency(typeof client.landCommission === 'string' ? parseFloat(client.landCommission) : client.landCommission)}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 text-xs">Com. Casa</span>
                          <p className="text-emerald-400">{formatCurrency(typeof client.houseCommission === 'string' ? parseFloat(client.houseCommission) : client.houseCommission)}</p>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-slate-600/30">
                        <span className="text-slate-400 text-xs">Total Comissão</span>
                        <p className="text-lg font-bold text-emerald-400">
                          {formatCurrency((typeof client.landCommission === 'string' ? parseFloat(client.landCommission) : client.landCommission || 0) + (typeof client.houseCommission === 'string' ? parseFloat(client.houseCommission) : client.houseCommission || 0))}
                        </p>
                      </div>
                    </div>

                    {/* Desktop */}
                    <div className="hidden md:grid grid-cols-7 gap-2 items-center">
                      <div>
                        <span className="font-medium text-white">{client.name}</span>
                        {client.purchaseType && (
                          <span className="block text-xs text-slate-400">
                            {purchaseTypeLabels[client.purchaseType] || client.purchaseType}
                          </span>
                        )}
                      </div>
                      <div className="text-right text-white">{formatCurrency(client.landValue)}</div>
                      <div className="text-right text-white">{formatCurrency(client.houseValue)}</div>
                      <div className="text-center text-xs text-slate-300">
                        <span className="block">T: {client.landCommissionPercent || '2.5'}%</span>
                        <span className="block">C: {client.houseCommissionPercent || '2.5'}%</span>
                      </div>
                      <div className="text-right text-emerald-400">{formatCurrency(typeof client.landCommission === 'string' ? parseFloat(client.landCommission) : client.landCommission)}</div>
                      <div className="text-right text-emerald-400">{formatCurrency(typeof client.houseCommission === 'string' ? parseFloat(client.houseCommission) : client.houseCommission)}</div>
                      <div className="text-right font-bold text-emerald-400">
                        {formatCurrency((typeof client.landCommission === 'string' ? parseFloat(client.landCommission) : client.landCommission || 0) + (typeof client.houseCommission === 'string' ? parseFloat(client.houseCommission) : client.houseCommission || 0))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Rodapé com totais */}
              <div className="p-4 bg-emerald-900/30 border-t border-emerald-500/30">
                {/* Mobile */}
                <div className="md:hidden space-y-3">
                  <h3 className="font-bold text-emerald-400 text-sm">TOTAIS</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-slate-400 text-xs">Total Terrenos</span>
                      <p className="text-white font-bold">{formatCurrency(vgvData.totals.totalLandValue)}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs">Total Casas</span>
                      <p className="text-white font-bold">{formatCurrency(vgvData.totals.totalHouseValue)}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs">Com. Terrenos</span>
                      <p className="text-emerald-400 font-bold">{formatCurrency(vgvData.totals.totalLandCommission)}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs">Com. Casas</span>
                      <p className="text-emerald-400 font-bold">{formatCurrency(vgvData.totals.totalHouseCommission)}</p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-emerald-500/30 grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-400 text-xs">VGV Total</span>
                      <p className="text-xl font-bold text-white">{formatCurrency(vgvData.totals.totalVGV)}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs">Comissão Total</span>
                      <p className="text-xl font-bold text-emerald-400">{formatCurrency(vgvData.totals.totalCommission)}</p>
                    </div>
                  </div>
                </div>

                {/* Desktop */}
                <div className="hidden md:grid grid-cols-7 gap-2 items-center font-bold">
                  <div className="text-emerald-400">TOTAIS</div>
                  <div className="text-right text-white">{formatCurrency(vgvData.totals.totalLandValue)}</div>
                  <div className="text-right text-white">{formatCurrency(vgvData.totals.totalHouseValue)}</div>
                  <div className="text-center text-slate-400">-</div>
                  <div className="text-right text-emerald-400">{formatCurrency(vgvData.totals.totalLandCommission)}</div>
                  <div className="text-right text-emerald-400">{formatCurrency(vgvData.totals.totalHouseCommission)}</div>
                  <div className="text-right text-emerald-400 text-lg">{formatCurrency(vgvData.totals.totalCommission)}</div>
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 text-center">
              <Users size={48} className="mx-auto text-slate-600 mb-4" />
              <p className="text-slate-400 mb-2">Nenhum cliente com valores cadastrados</p>
              <p className="text-sm text-slate-500">
                Cadastre clientes com valores de terreno e casa para visualizar o VGV
              </p>
              <PremiumButton
                onClick={() => navigate('/clientes')}
                icon={Users}
                variant="accent"
                className="mt-4"
              >
                Ir para Clientes
              </PremiumButton>
            </div>
          )}
        </div>

        {/* Metas (placeholder para futuro) */}
        <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
            <Target size={20} className="text-amber-400" />
            Metas de Vendas
          </h2>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-400">Meta Mensal</span>
                <span className="text-sm text-white">
                  {vgvData ? formatCurrencyShort(vgvData.totals.totalVGV) : 'R$ 0'} / R$ 500K
                </span>
              </div>
              <div className="h-3 bg-slate-900 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, ((vgvData?.totals.totalVGV || 0) / 500000) * 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-400">Meta de Comissão</span>
                <span className="text-sm text-white">
                  {vgvData ? formatCurrencyShort(vgvData.totals.totalCommission) : 'R$ 0'} / R$ 15K
                </span>
              </div>
              <div className="h-3 bg-slate-900 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, ((vgvData?.totals.totalCommission || 0) / 15000) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
