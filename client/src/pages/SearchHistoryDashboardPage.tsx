import React, { useState, useMemo } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calendar, TrendingUp, Search, AlertCircle, CheckCircle, Clock, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Dashboard de Histórico de Buscas
 * Visualiza estatísticas e resultados de buscas realizadas
 */

interface SearchHistoryRecord {
  id: string;
  searchType: 'properties' | 'leads' | 'scraping';
  platform?: 'facebook' | 'instagram' | 'all';
  keywords: string[];
  cities: string[];
  resultsCount: number;
  status: 'completed' | 'failed' | 'pending';
  errorMessage?: string;
  createdAt: Date;
}

export default function SearchHistoryDashboardPage() {
  const [dateRange, setDateRange] = useState<'7days' | '30days' | '90days'>('30days');
  const [selectedSearchType, setSelectedSearchType] = useState<'all' | 'leads' | 'properties' | 'scraping'>('all');

  // Mock data - em produção, viriam do tRPC
  const mockHistory: SearchHistoryRecord[] = [
    {
      id: '1',
      searchType: 'leads',
      platform: 'facebook',
      keywords: ['casa', 'terreno'],
      cities: ['nova santa rita'],
      resultsCount: 12,
      status: 'completed',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      id: '2',
      searchType: 'leads',
      platform: 'instagram',
      keywords: ['imóvel', 'sítio'],
      cities: ['nova santa rita', 'gravataí'],
      resultsCount: 8,
      status: 'completed',
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    },
    {
      id: '3',
      searchType: 'leads',
      platform: 'facebook',
      keywords: ['casa', 'terreno'],
      cities: ['nova santa rita'],
      resultsCount: 0,
      status: 'failed',
      errorMessage: 'Token expirado',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
    {
      id: '4',
      searchType: 'leads',
      platform: 'all',
      keywords: ['imóvel'],
      cities: ['nova santa rita'],
      resultsCount: 15,
      status: 'completed',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      id: '5',
      searchType: 'leads',
      platform: 'facebook',
      keywords: ['casa', 'terreno'],
      cities: ['nova santa rita'],
      resultsCount: 10,
      status: 'completed',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      id: '6',
      searchType: 'leads',
      platform: 'instagram',
      keywords: ['sítio'],
      cities: ['nova santa rita'],
      resultsCount: 5,
      status: 'completed',
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    },
  ];

  // Filtrar por tipo de busca
  const filteredHistory = useMemo(() => {
    return mockHistory.filter((item) =>
      selectedSearchType === 'all' ? true : item.searchType === selectedSearchType
    );
  }, [selectedSearchType]);

  // Dados para gráfico de resultados por dia
  const resultsPerDay = useMemo(() => {
    const data: Record<string, number> = {};

    filteredHistory.forEach((item) => {
      const date = new Date(item.createdAt).toLocaleDateString('pt-BR');
      data[date] = (data[date] || 0) + item.resultsCount;
    });

    return Object.entries(data)
      .map(([date, count]) => ({ date, resultados: count }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [filteredHistory]);

  // Dados para gráfico de plataformas
  const platformStats = useMemo(() => {
    const data: Record<string, number> = {};

    filteredHistory.forEach((item) => {
      const platform = item.platform || 'all';
      data[platform] = (data[platform] || 0) + 1;
    });

    return Object.entries(data).map(([platform, count]) => ({
      name: platform === 'all' ? 'Todas' : platform.charAt(0).toUpperCase() + platform.slice(1),
      value: count,
    }));
  }, [filteredHistory]);

  // Dados para gráfico de status
  const statusStats = useMemo(() => {
    const data: Record<string, number> = {};

    filteredHistory.forEach((item) => {
      data[item.status] = (data[item.status] || 0) + 1;
    });

    return Object.entries(data).map(([status, count]) => ({
      name: status === 'completed' ? 'Concluído' : status === 'failed' ? 'Falhou' : 'Pendente',
      value: count,
    }));
  }, [filteredHistory]);

  // Estatísticas gerais
  const stats = useMemo(() => {
    const total = filteredHistory.length;
    const completed = filteredHistory.filter((item) => item.status === 'completed').length;
    const failed = filteredHistory.filter((item) => item.status === 'failed').length;
    const totalResults = filteredHistory.reduce((sum, item) => sum + item.resultsCount, 0);
    const avgResults = total > 0 ? Math.round(totalResults / total) : 0;

    return { total, completed, failed, totalResults, avgResults };
  }, [filteredHistory]);

  const COLORS = ['#10b981', '#f97316', '#3b82f6'];

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Tipo de Busca',
      'Plataforma',
      'Palavras-chave',
      'Cidades',
      'Resultados',
      'Status',
      'Data de Criação',
    ];

    const rows = filteredHistory.map((search) => [
      search.id,
      search.searchType,
      search.platform || '-',
      search.keywords.join('; '),
      search.cities.join('; '),
      search.resultsCount,
      search.status,
      formatDate(search.createdAt),
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) =>
        row
          .map((cell) => {
            const escaped = String(cell).replace(/"/g, '""');
            return `"${escaped}"`;
          })
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `historico-buscas-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-montserrat font-bold text-foreground">Histórico de Buscas</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Visualize estatísticas e resultados de suas buscas agendadas
            </p>
          </div>
          <Button
            onClick={handleExportCSV}
            className="bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold"
          >
            <Download size={18} className="mr-2" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Filters */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 flex flex-wrap gap-3">
          <div>
            <label className="text-sm font-roboto font-medium text-foreground block mb-2">
              Tipo de Busca
            </label>
            <select
              value={selectedSearchType}
              onChange={(e) => setSelectedSearchType(e.target.value as any)}
              className="bg-muted/50 border border-muted/50 rounded-lg px-3 py-2 text-foreground"
            >
              <option value="all">Todas</option>
              <option value="leads">Leads</option>
              <option value="properties">Imóveis</option>
              <option value="scraping">Scraping</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-roboto font-medium text-foreground block mb-2">
              Período
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              className="bg-muted/50 border border-muted/50 rounded-lg px-3 py-2 text-foreground"
            >
              <option value="7days">Últimos 7 dias</option>
              <option value="30days">Últimos 30 dias</option>
              <option value="90days">Últimos 90 dias</option>
            </select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="p-2 rounded-lg bg-blue-500/20">
                <Search size={20} className="text-blue-400" />
              </div>
            </div>
            <p className="text-2xl font-montserrat font-bold text-foreground">{stats.total}</p>
            <p className="text-xs text-muted-foreground mt-1">Total de Buscas</p>
          </div>

          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="p-2 rounded-lg bg-green-500/20">
                <CheckCircle size={20} className="text-green-400" />
              </div>
            </div>
            <p className="text-2xl font-montserrat font-bold text-foreground">{stats.completed}</p>
            <p className="text-xs text-muted-foreground mt-1">Concluídas</p>
          </div>

          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="p-2 rounded-lg bg-red-500/20">
                <AlertCircle size={20} className="text-red-400" />
              </div>
            </div>
            <p className="text-2xl font-montserrat font-bold text-foreground">{stats.failed}</p>
            <p className="text-xs text-muted-foreground mt-1">Falhadas</p>
          </div>

          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="p-2 rounded-lg bg-purple-500/20">
                <TrendingUp size={20} className="text-purple-400" />
              </div>
            </div>
            <p className="text-2xl font-montserrat font-bold text-foreground">{stats.totalResults}</p>
            <p className="text-xs text-muted-foreground mt-1">Leads Encontrados</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Resultados por Dia */}
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
            <h2 className="text-lg font-montserrat font-bold text-foreground mb-4">Resultados por Dia</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={resultsPerDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="resultados"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: '#10b981' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Plataformas */}
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
            <h2 className="text-lg font-montserrat font-bold text-foreground mb-4">Buscas por Plataforma</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={platformStats}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {platformStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Status */}
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
            <h2 className="text-lg font-montserrat font-bold text-foreground mb-4">Status das Buscas</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                />
                <Bar dataKey="value" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Média de Resultados */}
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
            <h2 className="text-lg font-montserrat font-bold text-foreground mb-4">Estatísticas Gerais</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground font-roboto">Média de Resultados:</span>
                <span className="text-2xl font-montserrat font-bold text-primary">{stats.avgResults}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground font-roboto">Taxa de Sucesso:</span>
                <span className="text-2xl font-montserrat font-bold text-green-400">
                  {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground font-roboto">Taxa de Erro:</span>
                <span className="text-2xl font-montserrat font-bold text-red-400">
                  {stats.total > 0 ? Math.round((stats.failed / stats.total) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Searches */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
          <h2 className="text-lg font-montserrat font-bold text-foreground mb-4">Buscas Recentes</h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredHistory.length === 0 ? (
              <p className="text-muted-foreground font-roboto text-center py-8">
                Nenhuma busca encontrada
              </p>
            ) : (
              filteredHistory.map((search) => (
                <div
                  key={search.id}
                  className="flex items-start justify-between p-3 rounded-lg bg-white/5 border border-white/10 hover:border-white/20 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-roboto ${
                          search.status === 'completed'
                            ? 'bg-green-500/20 text-green-400'
                            : search.status === 'failed'
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}
                      >
                        {search.status === 'completed'
                          ? '✓ Concluído'
                          : search.status === 'failed'
                          ? '✗ Falhou'
                          : '⏳ Pendente'}
                      </span>
                      <span className="text-xs text-muted-foreground font-roboto">
                        {search.platform ? search.platform.charAt(0).toUpperCase() + search.platform.slice(1) : 'N/A'}
                      </span>
                    </div>
                    <p className="text-sm font-roboto text-foreground">
                      {search.keywords.join(', ')} • {search.cities.join(', ')}
                    </p>
                    <p className="text-xs text-muted-foreground font-roboto mt-1">
                      {formatDate(search.createdAt)}
                    </p>
                    {search.errorMessage && (
                      <p className="text-xs text-red-400 font-roboto mt-1">Erro: {search.errorMessage}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-montserrat font-bold text-primary">
                      {search.resultsCount}
                    </p>
                    <p className="text-xs text-muted-foreground font-roboto">resultados</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
