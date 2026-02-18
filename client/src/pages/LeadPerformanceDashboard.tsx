/**
 * Dashboard de Performance de Leads
 * Mostra análise de ROI, taxa de conversão e performance por fonte
 */

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LineChart, Line, PieChart, Pie, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Target, DollarSign, Users } from 'lucide-react';

interface LeadMetrics {
  source: string;
  leadsFound: number;
  leadsConverted: number;
  conversionRate: number;
  averageValue: number;
  totalValue: number;
  roi: number;
}

interface PerformanceData {
  date: string;
  leadsFound: number;
  leadsConverted: number;
  revenue: number;
}

export default function LeadPerformanceDashboard() {
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'year'>('month');

  // Dados simulados - em produção, viriam do tRPC
  const metricsData: LeadMetrics[] = [
    {
      source: 'Facebook',
      leadsFound: 245,
      leadsConverted: 18,
      conversionRate: 7.3,
      averageValue: 15000,
      totalValue: 270000,
      roi: 3.2,
    },
    {
      source: 'Instagram',
      leadsFound: 189,
      leadsConverted: 12,
      conversionRate: 6.3,
      averageValue: 18000,
      totalValue: 216000,
      roi: 2.8,
    },
    {
      source: 'Portais',
      leadsFound: 312,
      leadsConverted: 28,
      conversionRate: 8.9,
      averageValue: 16500,
      totalValue: 462000,
      roi: 4.1,
    },
    {
      source: 'WhatsApp',
      leadsFound: 156,
      leadsConverted: 15,
      conversionRate: 9.6,
      averageValue: 17000,
      totalValue: 255000,
      roi: 3.9,
    },
    {
      source: 'Google Maps',
      leadsFound: 98,
      leadsConverted: 8,
      conversionRate: 8.1,
      averageValue: 14000,
      totalValue: 112000,
      roi: 2.5,
    },
    {
      source: 'Pipedrive',
      leadsFound: 67,
      leadsConverted: 9,
      conversionRate: 13.4,
      averageValue: 19000,
      totalValue: 171000,
      roi: 4.8,
    },
  ];

  // Dados de performance por dia
  const performanceData: PerformanceData[] = [
    { date: '01/02', leadsFound: 45, leadsConverted: 3, revenue: 45000 },
    { date: '02/02', leadsFound: 52, leadsConverted: 4, revenue: 64000 },
    { date: '03/02', leadsFound: 38, leadsConverted: 3, revenue: 48000 },
    { date: '04/02', leadsFound: 61, leadsConverted: 5, revenue: 85000 },
    { date: '05/02', leadsFound: 55, leadsConverted: 4, revenue: 68000 },
    { date: '06/02', leadsFound: 48, leadsConverted: 4, revenue: 56000 },
    { date: '07/02', leadsFound: 67, leadsConverted: 6, revenue: 102000 },
  ];

  // Cores para gráficos
  const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // Calcular totais
  const totals = useMemo(() => {
    return {
      totalLeads: metricsData.reduce((sum, m) => sum + m.leadsFound, 0),
      totalConverted: metricsData.reduce((sum, m) => sum + m.leadsConverted, 0),
      totalRevenue: metricsData.reduce((sum, m) => sum + m.totalValue, 0),
      averageConversion: (metricsData.reduce((sum, m) => sum + m.conversionRate, 0) / metricsData.length).toFixed(1),
      bestSource: metricsData.reduce((best, m) => (m.roi > best.roi ? m : best)),
    };
  }, []);

  // Dados para gráfico de pizza (por fonte)
  const pieData = metricsData.map((m) => ({
    name: m.source,
    value: m.leadsFound,
  }));

  // Dados para gráfico de barras (conversão)
  const conversionData = metricsData.map((m) => ({
    name: m.source,
    'Taxa de Conversão': m.conversionRate,
  }));

  return (
    <div className="min-h-screen bg-background p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard de Performance</h1>
        <p className="text-muted-foreground mt-2">Análise de ROI e performance de leads por fonte</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.totalLeads}</div>
            <p className="text-xs text-muted-foreground">Encontrados este mês</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Leads Convertidos</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.totalConverted}</div>
            <p className="text-xs text-muted-foreground">Taxa média: {totals.averageConversion}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {(totals.totalRevenue / 1000).toFixed(0)}k</div>
            <p className="text-xs text-muted-foreground">Gerado por leads</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Melhor Fonte</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.bestSource.source}</div>
            <p className="text-xs text-muted-foreground">ROI: {totals.bestSource.roi.toFixed(1)}x</p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Linha - Performance ao longo do tempo */}
        <Card>
          <CardHeader>
            <CardTitle>Performance ao Longo do Tempo</CardTitle>
            <CardDescription>Leads encontrados e convertidos por dia</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="leadsFound" stroke="#3b82f6" name="Leads Encontrados" />
                <Line type="monotone" dataKey="leadsConverted" stroke="#10b981" name="Convertidos" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gráfico de Pizza - Distribuição por fonte */}
        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Fonte</CardTitle>
            <CardDescription>Proporção de leads por canal</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={80} fill="#8884d8" dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tabela de Métricas */}
      <Card>
        <CardHeader>
          <CardTitle>Métricas por Fonte</CardTitle>
          <CardDescription>Análise detalhada de cada canal de busca</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4 font-semibold">Fonte</th>
                  <th className="text-right py-2 px-4 font-semibold">Leads</th>
                  <th className="text-right py-2 px-4 font-semibold">Convertidos</th>
                  <th className="text-right py-2 px-4 font-semibold">Taxa %</th>
                  <th className="text-right py-2 px-4 font-semibold">Valor Médio</th>
                  <th className="text-right py-2 px-4 font-semibold">Total</th>
                  <th className="text-right py-2 px-4 font-semibold">ROI</th>
                </tr>
              </thead>
              <tbody>
                {metricsData.map((metric, idx) => (
                  <tr key={idx} className="border-b hover:bg-muted/50 cursor-pointer" onClick={() => setSelectedSource(metric.source)}>
                    <td className="py-3 px-4 font-medium">{metric.source}</td>
                    <td className="text-right py-3 px-4">{metric.leadsFound}</td>
                    <td className="text-right py-3 px-4">{metric.leadsConverted}</td>
                    <td className="text-right py-3 px-4">
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">{metric.conversionRate.toFixed(1)}%</span>
                    </td>
                    <td className="text-right py-3 px-4">R$ {(metric.averageValue / 1000).toFixed(1)}k</td>
                    <td className="text-right py-3 px-4 font-semibold">R$ {(metric.totalValue / 1000).toFixed(0)}k</td>
                    <td className="text-right py-3 px-4">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">{metric.roi.toFixed(1)}x</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Gráfico de Barras - Taxa de Conversão */}
      <Card>
        <CardHeader>
          <CardTitle>Taxa de Conversão por Fonte</CardTitle>
          <CardDescription>Comparação de efetividade de cada canal</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={conversionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="Taxa de Conversão" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recomendações */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">💡 Recomendações</CardTitle>
        </CardHeader>
        <CardContent className="text-blue-800 space-y-2">
          <p>✓ {totals.bestSource.source} é sua fonte mais eficiente com ROI de {totals.bestSource.roi.toFixed(1)}x</p>
          <p>✓ Aumente investimento em {totals.bestSource.source} para maximizar retorno</p>
          <p>✓ Otimize estratégia em fontes com taxa de conversão abaixo de 7%</p>
          <p>✓ Mantenha monitoramento contínuo de performance para ajustes rápidos</p>
        </CardContent>
      </Card>
    </div>
  );
}
