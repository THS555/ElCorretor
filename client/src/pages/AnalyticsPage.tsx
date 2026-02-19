import { useState, useEffect, Component, ReactNode } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, Home, DollarSign, Loader2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';

// Error Boundary Component
class ErrorBoundary extends Component<{ children: ReactNode, fallback: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode, fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("Analytics Error Boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [granularity, setGranularity] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates | null>(null);
  const [cubValue, setCubValue] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  // Buscar dados reais do tRPC
  const { data: vgvData, isLoading: vgvLoading } = trpc.leads.getVGV.useQuery();
  const { data: detailedVgv, isLoading: detailedLoading } = trpc.leads.getDetailedVGV.useQuery();
  const { data: properties, isLoading: propertiesLoading } = trpc.property.list.useQuery({});

  // Buscar cotação do dólar
  useEffect(() => {
    const fetchExchangeRates = async () => {
      try {
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
        const data = await response.json();
        setExchangeRates({
          BRL: data.rates.BRL,
          lastUpdated: new Date().toLocaleString('pt-BR'),
        });
      } catch (error) {
        console.error('Erro ao buscar cotação:', error);
      }
    };

    // CUB/RS aproximado (valor em R$ por m²) - atualizar com API real se disponível
    // Valor aproximado para RS em 2026
    setCubValue(4850);

    fetchExchangeRates();
    setLoading(false);
  }, []);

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

  // Preparar dados para gráficos
  const propertyTypeData = properties && properties.length > 0 ? [
    {
      type: 'Casa',
      count: properties.filter((p: any) => p.type === 'casa').length,
      value: vgvData?.totals?.totalHouseValue || 0,
    },
    {
      type: 'Terreno',
      count: properties.filter((p: any) => p.type === 'terreno').length,
      value: vgvData?.totals?.totalLandValue || 0,
    },
    {
      type: 'Apartamento',
      count: properties.filter((p: any) => p.type === 'apartamento').length,
      value: 0,
    },
  ] : [
    { type: 'Casa', count: 0, value: 0 },
    { type: 'Terreno', count: 0, value: 0 },
    { type: 'Apartamento', count: 0, value: 0 },
  ];

  const commissionData = vgvData && vgvData.totals ? [
    {
      type: 'Terreno',
      commission: vgvData.totals.totalLandCommission || 0,
      color: '#3B82F6',
    },
    {
      type: 'Casa',
      commission: vgvData.totals.totalHouseCommission || 0,
      color: '#10B981',
    },
  ] : [];

  const stats = [
    {
      label: 'Imóveis Ativos',
      value: properties?.length || '0',
      change: '+0',
      icon: Home,
      color: 'from-primary to-emerald-600',
    },
    {
      label: 'Clientes com Vendas',
      value: vgvData?.clients?.length || '0',
      change: '+0',
      icon: Users,
      color: 'from-accent to-orange-600',
    },
    {
      label: 'VGV Total',
      value: formatCurrencyShort(vgvData?.totals?.totalVGV || 0),
      change: '+0',
      icon: TrendingUp,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      label: 'Comissão Total',
      value: formatCurrencyShort(vgvData?.totals?.totalCommission || 0),
      change: '+0',
      icon: DollarSign,
      color: 'from-purple-500 to-pink-500',
    },
  ];

  const isLoadingData = loading || vgvLoading || propertiesLoading;

  return (
    <ErrorBoundary fallback={
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="bg-card border border-destructive/50 p-8 rounded-2xl max-w-md text-center space-y-4">
          <h2 className="text-2xl font-montserrat font-bold text-destructive">Erro no Dashboard</h2>
          <p className="text-muted-foreground font-roboto">Ocorreu um erro ao carregar os dados do Analytics. Tente atualizar a página ou verificar sua conexão.</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-primary text-white font-bold h-12 rounded-lg"
          >
            Atualizar Página
          </button>
        </div>
      </div>
    }>
      <div className="min-h-screen bg-background pb-24">
        {/* Header */}
        <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
          <div className="container py-4">
            <h1 className="text-2xl font-montserrat font-bold text-foreground">Analytics</h1>
            <p className="text-sm text-muted-foreground mt-1">Visualize seu desempenho em tempo real</p>
          </div>
        </div>
        {/* ... Rest of the component ... */}

        {/* Main Content */}
        <div className="container py-6 space-y-6">
          {/* Time Range Selector */}
          <div className="flex gap-2">
            {(['7d', '30d', '90d'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-lg font-roboto font-medium transition-all ${timeRange === range
                  ? 'bg-primary text-white'
                  : 'bg-muted/20 border border-muted/30 text-muted-foreground hover:border-primary/50'
                  }`}
              >
                {range === '7d' ? 'Últimos 7 dias' : range === '30d' ? 'Últimos 30 dias' : 'Últimos 90 dias'}
              </button>
            ))}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 hover:border-primary/50 transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.color}`}>
                      <Icon size={20} className="text-white" />
                    </div>
                  </div>
                  <p className="text-2xl font-montserrat font-bold text-foreground">
                    {isLoadingData ? <Loader2 className="animate-spin" size={20} /> : stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 font-roboto">{stat.label}</p>
                </div>
              );
            })}
          </div>

          {/* Cotação e CUB */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
              <p className="text-xs text-muted-foreground mb-2">Cotação USD/BRL</p>
              <p className="text-2xl font-montserrat font-bold text-foreground">
                {exchangeRates ? `R$ ${exchangeRates.BRL.toFixed(2)}` : 'Carregando...'}
              </p>
              <p className="text-xs text-muted-foreground mt-2">{exchangeRates?.lastUpdated}</p>
            </div>
            <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
              <p className="text-xs text-muted-foreground mb-2">CUB/RS (m²)</p>
              <p className="text-2xl font-montserrat font-bold text-foreground">
                {formatCurrency(cubValue)}
              </p>
              <p className="text-xs text-muted-foreground mt-2">Valor aproximado</p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Imóveis por Tipo */}
            <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6">
              <h3 className="font-montserrat font-bold text-foreground mb-4">Imóveis por Tipo</h3>
              {isLoadingData ? (
                <div className="h-64 flex items-center justify-center">
                  <Loader2 className="animate-spin text-primary" size={32} />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={propertyTypeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="type" stroke="rgba(255,255,255,0.5)" />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(26, 26, 46, 0.9)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="count" fill="#00D084" name="Quantidade" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Comissões por Tipo */}
            <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6">
              <h3 className="font-montserrat font-bold text-foreground mb-4">Comissões por Tipo</h3>
              {isLoadingData ? (
                <div className="h-64 flex items-center justify-center">
                  <Loader2 className="animate-spin text-primary" size={32} />
                </div>
              ) : commissionData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={commissionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ type, commission }) => `${type}: ${formatCurrency(commission)}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="commission"
                    >
                      {commissionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(26, 26, 46, 0.9)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '8px',
                      }}
                      formatter={(value) => formatCurrency(value as number)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Nenhuma comissão registrada
                </div>
              )}
            </div>

            {/* VGV por Tipo */}
            <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 lg:col-span-2">
              <h3 className="font-montserrat font-bold text-foreground mb-4">VGV por Tipo de Imóvel</h3>
              {isLoadingData ? (
                <div className="h-64 flex items-center justify-center">
                  <Loader2 className="animate-spin text-primary" size={32} />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={propertyTypeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="type" stroke="rgba(255,255,255,0.5)" />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(26, 26, 46, 0.9)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '8px',
                      }}
                      formatter={(value) => formatCurrency(value as number)}
                    />
                    <Legend />
                    <Bar dataKey="value" fill="#FF6B6B" name="Valor (R$)" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Detalhamento por Período */}
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <h3 className="font-montserrat font-bold text-foreground">Desempenho por Período</h3>
              <div className="flex bg-muted/20 p-1 rounded-lg border border-muted/30">
                {[
                  { id: 'monthly', label: 'Mensal' },
                  { id: 'quarterly', label: 'Trimestral' },
                  { id: 'yearly', label: 'Anual' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setGranularity(item.id as any)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${granularity === item.id
                      ? 'bg-primary text-white shadow-lg'
                      : 'text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {detailedLoading ? (
              <div className="h-64 flex items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={32} />
              </div>
            ) : detailedVgv && detailedVgv[granularity]?.length > 0 ? (
              <div className="space-y-6">
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={detailedVgv[granularity]}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis dataKey="label" stroke="rgba(255,255,255,0.5)" />
                      <YAxis stroke="rgba(255,255,255,0.5)" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(26, 26, 46, 0.9)',
                          border: '1px solid rgba(255,255,255,0.2)',
                          borderRadius: '8px',
                        }}
                        formatter={(value) => formatCurrency(value as number)}
                      />
                      <Legend />
                      <Bar dataKey="vgv" fill="#FF6B6B" name="VGV Total" />
                      <Bar dataKey="commission" fill="#4ECDC4" name="Comissão Total" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="py-3 px-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Período</th>
                        <th className="py-3 px-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">VGV</th>
                        <th className="py-3 px-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Comissão T.</th>
                        <th className="py-3 px-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Com. Terreno</th>
                        <th className="py-3 px-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Com. Casa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {detailedVgv[granularity].map((item: any) => (
                        <tr key={item.label} className="hover:bg-white/5 transition-colors">
                          <td className="py-4 px-4 text-sm font-medium text-white">{item.label}</td>
                          <td className="py-4 px-4 text-sm font-bold text-sky-400">{formatCurrency(item.vgv)}</td>
                          <td className="py-4 px-4 text-sm font-bold text-emerald-400">{formatCurrency(item.commission)}</td>
                          <td className="py-4 px-4 text-sm text-slate-300">{formatCurrency(item.landComm)}</td>
                          <td className="py-4 px-4 text-sm text-slate-300">{formatCurrency(item.houseComm)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                Nenhum dado disponível para este período
              </div>
            )}
          </div>

          {/* Insights */}
          <div className="rounded-xl backdrop-blur-md bg-primary/10 border border-primary/30 p-4 space-y-3">
            <h3 className="font-montserrat font-bold text-primary">💡 Insights</h3>
            <ul className="space-y-2 text-sm text-foreground/80 font-roboto">
              <li>✅ <strong>Total de Imóveis:</strong> {properties?.length || 0} imóveis cadastrados</li>
              <li>✅ <strong>Clientes com Vendas:</strong> {vgvData?.clients?.length || 0} clientes</li>
              <li>✅ <strong>VGV Total:</strong> {formatCurrencyShort(vgvData?.totals?.totalVGV || 0)}</li>
              <li>✅ <strong>Comissão Total:</strong> {formatCurrencyShort(vgvData?.totals?.totalCommission || 0)}</li>
              {exchangeRates && (
                <li>✅ <strong>Cotação USD/BRL:</strong> R$ {exchangeRates.BRL.toFixed(2)} (atualizado em tempo real)</li>
              )}
            </ul>
          </div>

          {/* Export Button */}
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
            <button className="w-full bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold h-12 rounded-lg transition-all">
              📊 Exportar Relatório
            </button>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}
