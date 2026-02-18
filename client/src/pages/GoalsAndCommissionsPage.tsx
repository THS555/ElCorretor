import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Target, TrendingUp, Award, DollarSign } from 'lucide-react';

/**
 * Dashboard de Metas e Comissões
 * Dark Mode Luxuoso
 */

const monthlyData = [
  { month: 'Jan', vendas: 2, meta: 3, comissao: 5000 },
  { month: 'Fev', vendas: 3, meta: 3, comissao: 7500 },
  { month: 'Mar', vendas: 2, meta: 3, comissao: 5000 },
  { month: 'Abr', vendas: 4, meta: 3, comissao: 10000 },
  { month: 'Mai', vendas: 3, meta: 3, comissao: 7500 },
  { month: 'Jun', vendas: 5, meta: 3, comissao: 12500 },
];

const conversionData = [
  { name: 'Convertidos', value: 12, fill: '#10b981' },
  { name: 'Em Andamento', value: 8, fill: '#f97316' },
  { name: 'Perdidos', value: 5, fill: '#ef4444' },
];

export default function GoalsAndCommissionsPage() {
  const stats = [
    {
      label: 'Meta Mensal',
      value: '3 vendas',
      achieved: '4 vendas',
      percentage: 133,
      icon: Target,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      label: 'Comissão Acumulada',
      value: 'R$ 47.500',
      subtext: 'Este mês',
      icon: DollarSign,
      color: 'from-green-500 to-emerald-600',
    },
    {
      label: 'Taxa de Conversão',
      value: '60%',
      subtext: '12 de 20 leads',
      icon: TrendingUp,
      color: 'from-yellow-500 to-orange-500',
    },
    {
      label: 'Ranking',
      value: '2º lugar',
      subtext: 'Entre 5 corretores',
      icon: Award,
      color: 'from-purple-500 to-pink-500',
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <h1 className="text-2xl font-montserrat font-bold text-foreground">Metas e Comissões</h1>
          <p className="text-sm text-muted-foreground mt-1">Acompanhe seu desempenho e ganhos</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className={`rounded-xl backdrop-blur-md bg-gradient-to-br ${stat.color} p-4 text-white`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-xs opacity-90 font-roboto">{stat.label}</p>
                    <p className="font-montserrat font-bold text-lg mt-1">{stat.value}</p>
                    {stat.subtext && <p className="text-xs opacity-75 font-roboto mt-1">{stat.subtext}</p>}
                  </div>
                  <Icon size={24} className="opacity-50" />
                </div>
                {stat.percentage && (
                  <div className="text-xs font-roboto opacity-90">
                    {stat.percentage}% da meta ✅
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Charts */}
        <div className="space-y-6">
          {/* Sales vs Meta */}
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6">
            <h2 className="font-montserrat font-bold text-foreground mb-4">Vendas vs Meta</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="vendas" fill="#10b981" name="Vendas Realizadas" />
                <Bar dataKey="meta" fill="#f97316" name="Meta" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Commission Trend */}
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6">
            <h2 className="font-montserrat font-bold text-foreground mb-4">Comissão Mensal</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '8px',
                  }}
                  formatter={(value) => `R$ ${value.toLocaleString('pt-BR')}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="comissao"
                  stroke="#10b981"
                  name="Comissão (R$)"
                  strokeWidth={2}
                  dot={{ fill: '#10b981', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Conversion Rate */}
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6">
            <h2 className="font-montserrat font-bold text-foreground mb-4">Taxa de Conversão</h2>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={conversionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {conversionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Detailed Stats */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <h2 className="font-montserrat font-bold text-foreground">Estatísticas Detalhadas</h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-muted/30 p-3">
              <p className="text-xs text-muted-foreground font-roboto">Leads Gerados</p>
              <p className="font-montserrat font-bold text-foreground text-lg mt-1">25</p>
              <p className="text-xs text-emerald-400 font-roboto mt-1">+5 este mês</p>
            </div>

            <div className="rounded-lg bg-muted/30 p-3">
              <p className="text-xs text-muted-foreground font-roboto">Leads Convertidos</p>
              <p className="font-montserrat font-bold text-foreground text-lg mt-1">12</p>
              <p className="text-xs text-emerald-400 font-roboto mt-1">48% de conversão</p>
            </div>

            <div className="rounded-lg bg-muted/30 p-3">
              <p className="text-xs text-muted-foreground font-roboto">Valor Médio de Venda</p>
              <p className="font-montserrat font-bold text-foreground text-lg mt-1">R$ 250k</p>
              <p className="text-xs text-emerald-400 font-roboto mt-1">+10% vs mês anterior</p>
            </div>

            <div className="rounded-lg bg-muted/30 p-3">
              <p className="text-xs text-muted-foreground font-roboto">Comissão Média</p>
              <p className="font-montserrat font-bold text-foreground text-lg mt-1">R$ 3.958</p>
              <p className="text-xs text-emerald-400 font-roboto mt-1">Por venda</p>
            </div>

            <div className="rounded-lg bg-primary/20 border border-primary/30 p-3 col-span-2">
              <p className="text-xs text-muted-foreground font-roboto">Projeção de Renda (12 meses)</p>
              <p className="font-montserrat font-bold text-primary text-xl mt-1">R$ 190.000</p>
              <p className="text-xs text-primary/70 font-roboto mt-1">Baseado em 4 vendas/mês</p>
            </div>
          </div>
        </div>

        {/* Ranking */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <h2 className="font-montserrat font-bold text-foreground">Ranking de Corretores</h2>

          <div className="space-y-2">
            {[
              { position: 1, name: 'Carlos Silva', sales: 8, commission: 'R$ 80k', medal: '🥇' },
              { position: 2, name: 'Você', sales: 4, commission: 'R$ 47.5k', medal: '🥈', highlight: true },
              { position: 3, name: 'Ana Costa', sales: 3, commission: 'R$ 35k', medal: '🥉' },
              { position: 4, name: 'Bruno Santos', sales: 2, commission: 'R$ 20k', medal: '4️⃣' },
              { position: 5, name: 'Maria Oliveira', sales: 1, commission: 'R$ 10k', medal: '5️⃣' },
            ].map((corrector) => (
              <div
                key={corrector.position}
                className={`rounded-lg p-3 flex items-center justify-between ${
                  corrector.highlight ? 'bg-primary/20 border border-primary/30' : 'bg-muted/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{corrector.medal}</span>
                  <div>
                    <p className="font-roboto font-bold text-foreground">{corrector.name}</p>
                    <p className="text-xs text-muted-foreground">{corrector.sales} vendas</p>
                  </div>
                </div>
                <p className="font-montserrat font-bold text-foreground">{corrector.commission}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
