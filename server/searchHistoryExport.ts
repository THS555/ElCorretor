/**
 * Módulo de export de histórico de buscas
 * Exporta dados em CSV
 */

export interface SearchHistoryRecord {
  id: string;
  searchType: string;
  platform?: string;
  keywords: string;
  cities: string;
  resultsCount: number;
  status: string;
  createdAt: Date;
  completedAt?: Date;
}

/**
 * Exportar histórico como CSV
 */
export function exportToCSV(records: SearchHistoryRecord[]): string {
  const headers = [
    'ID',
    'Tipo de Busca',
    'Plataforma',
    'Palavras-chave',
    'Cidades',
    'Resultados',
    'Status',
    'Data de Criação',
    'Data de Conclusão',
  ];

  const rows = records.map((record) => [
    record.id,
    record.searchType,
    record.platform || '-',
    record.keywords,
    record.cities,
    record.resultsCount,
    record.status,
    new Date(record.createdAt).toLocaleString('pt-BR'),
    record.completedAt ? new Date(record.completedAt).toLocaleString('pt-BR') : '-',
  ]);

  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      row
        .map((cell) => {
          // Escapar aspas e quebras de linha
          const escaped = String(cell).replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(',')
    ),
  ].join('\n');

  return csv;
}

/**
 * Gerar nome de arquivo com timestamp
 */
export function generateFileName(format: 'csv'): string {
  const now = new Date();
  const timestamp = now
    .toISOString()
    .replace(/[:.]/g, '-')
    .split('T')[0];
  return `historico-buscas-${timestamp}.${format}`;
}

/**
 * Gerar estatísticas do histórico
 */
export function generateStatistics(records: SearchHistoryRecord[]): {
  totalSearches: number;
  completedSearches: number;
  failedSearches: number;
  totalResults: number;
  averageResults: number;
  successRate: number;
} {
  const totalSearches = records.length;
  const completedSearches = records.filter((r) => r.status === 'completed').length;
  const failedSearches = records.filter((r) => r.status === 'failed').length;
  const totalResults = records.reduce((sum, r) => sum + r.resultsCount, 0);
  const averageResults = totalSearches > 0 ? totalResults / totalSearches : 0;
  const successRate = totalSearches > 0 ? (completedSearches / totalSearches) * 100 : 0;

  return {
    totalSearches,
    completedSearches,
    failedSearches,
    totalResults,
    averageResults,
    successRate,
  };
}

/**
 * Formatar CSV com estatísticas no início
 */
export function exportToCSVWithStats(records: SearchHistoryRecord[]): string {
  const stats = generateStatistics(records);

  const statsSection = [
    '# ESTATÍSTICAS DO HISTÓRICO',
    `Total de Buscas,${stats.totalSearches}`,
    `Buscas Concluídas,${stats.completedSearches}`,
    `Buscas Falhadas,${stats.failedSearches}`,
    `Total de Resultados,${stats.totalResults}`,
    `Média de Resultados,${stats.averageResults.toFixed(2)}`,
    `Taxa de Sucesso,${stats.successRate.toFixed(2)}%`,
    '',
    '# DETALHES DAS BUSCAS',
  ].join('\n');

  const headers = [
    'ID',
    'Tipo de Busca',
    'Plataforma',
    'Palavras-chave',
    'Cidades',
    'Resultados',
    'Status',
    'Data de Criação',
    'Data de Conclusão',
  ];

  const rows = records.map((record) => [
    record.id,
    record.searchType,
    record.platform || '-',
    record.keywords,
    record.cities,
    record.resultsCount,
    record.status,
    new Date(record.createdAt).toLocaleString('pt-BR'),
    record.completedAt ? new Date(record.completedAt).toLocaleString('pt-BR') : '-',
  ]);

  const csv = [
    statsSection,
    headers.join(','),
    ...rows.map((row) =>
      row
        .map((cell) => {
          // Escapar aspas e quebras de linha
          const escaped = String(cell).replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(',')
    ),
  ].join('\n');

  return csv;
}
