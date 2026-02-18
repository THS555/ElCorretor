/**
 * Agendador de Buscas Automáticas
 * Executa buscas periodicamente (ex: diariamente) e notifica quando novos leads forem encontrados
 */

import { getDb, addSearchHistory } from './db';
import { simulateLeadSearch, searchFacebookLeads, searchInstagramLeads } from './socialMediaLeads';
import { notifyOwner } from './_core/notification';

interface ScheduledSearch {
  id: string;
  userId: number;
  searchType: 'properties' | 'leads' | 'scraping';
  sources?: ('facebook' | 'instagram' | 'portals' | 'whatsapp' | 'maps' | 'keywords' | 'pipedrive' | 'rdstation' | 'all')[];
  platform?: 'facebook' | 'instagram' | 'all';
  keywords: string[];
  cities: string[];
  filters?: Record<string, unknown>;
  frequency: 'daily' | 'weekly' | 'monthly'; // Frequência de execução
  lastRun?: Date;
  nextRun: Date;
  isActive: boolean;
  notifyOnResults?: boolean; // Notificar quando encontrar resultados
  consolidateResults?: boolean; // Consolidar resultados de múltiplas fontes
}

// Armazenar buscas agendadas em memória (em produção, seria no banco de dados)
const scheduledSearches: Map<string, ScheduledSearch> = new Map();

/**
 * Registra uma nova busca agendada
 */
export function scheduleSearch(search: Omit<ScheduledSearch, 'id' | 'nextRun'>): string {
  const id = `search_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const nextRun = calculateNextRun(search.frequency);

  const scheduledSearch: ScheduledSearch = {
    ...search,
    id,
    nextRun,
  };

  scheduledSearches.set(id, scheduledSearch);
  console.log(`[SearchScheduler] Nova busca agendada: ${id}`);

  return id;
}

/**
 * Remove uma busca agendada
 */
export function unscheduleSearch(id: string): boolean {
  const deleted = scheduledSearches.delete(id);
  if (deleted) {
    console.log(`[SearchScheduler] Busca removida: ${id}`);
  }
  return deleted;
}

/**
 * Lista todas as buscas agendadas de um usuário
 */
export function getScheduledSearches(userId: number): ScheduledSearch[] {
  return Array.from(scheduledSearches.values()).filter(s => s.userId === userId);
}

/**
 * Calcula a próxima data de execução baseada na frequência
 */
function calculateNextRun(frequency: 'daily' | 'weekly' | 'monthly'): Date {
  const now = new Date();
  const next = new Date(now);

  switch (frequency) {
    case 'daily':
      next.setDate(next.getDate() + 1);
      next.setHours(9, 0, 0, 0); // 9 AM
      break;
    case 'weekly':
      next.setDate(next.getDate() + 7);
      next.setHours(9, 0, 0, 0); // 9 AM
      break;
    case 'monthly':
      next.setMonth(next.getMonth() + 1);
      next.setDate(1);
      next.setHours(9, 0, 0, 0); // 9 AM
      break;
  }

  return next;
}

/**
 * Executa uma busca agendada
 */
async function executeScheduledSearch(search: ScheduledSearch): Promise<void> {
  try {
    console.log(`[SearchScheduler] Executando busca: ${search.id}`);

    let resultsCount = 0;

    if (search.searchType === 'leads') {
      // Buscar leads em redes sociais
      let results = [];
      
      // Usar simulação por padrão (em produção, usar token real)
      results = simulateLeadSearch(search.keywords, search.cities);

      resultsCount = results.length;

      // Registrar no histórico
      await addSearchHistory({
        userId: search.userId,
        searchType: 'leads',
        platform: search.platform,
        keywords: JSON.stringify(search.keywords),
        cities: JSON.stringify(search.cities),
        filters: JSON.stringify(search.filters || {}),
        resultsCount,
        status: 'completed',
      });

      // Notificar se encontrou novos leads
      if (resultsCount > 0) {
        await notifyOwner({
          title: '🔔 Novos Leads Encontrados',
          content: `Busca agendada encontrou ${resultsCount} novo(s) lead(s) em ${search.cities.join(', ')} buscando por: ${search.keywords.join(', ')}`,
        });
      }
    } else if (search.searchType === 'properties') {
      // Buscar propriedades (implementar conforme necessário)
      console.log(`[SearchScheduler] Busca de propriedades agendada não implementada ainda`);
    } else if (search.searchType === 'scraping') {
      // Executar scraping (implementar conforme necessário)
      console.log(`[SearchScheduler] Scraping agendado não implementado ainda`);
    }

    // Atualizar próxima execução
    search.lastRun = new Date();
    search.nextRun = calculateNextRun(search.frequency);

    console.log(`[SearchScheduler] Busca executada com sucesso: ${search.id} (${resultsCount} resultados)`);
  } catch (error) {
    console.error(`[SearchScheduler] Erro ao executar busca ${search.id}:`, error);

    // Registrar erro no histórico
    await addSearchHistory({
      userId: search.userId,
      searchType: search.searchType,
      platform: search.platform,
      keywords: JSON.stringify(search.keywords),
      cities: JSON.stringify(search.cities),
      filters: JSON.stringify(search.filters || {}),
      resultsCount: 0,
      status: 'failed',
      errorMessage: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Inicia o agendador (deve ser chamado uma vez ao iniciar a aplicação)
 */
export function startScheduler(): void {
  console.log('[SearchScheduler] Iniciando agendador de buscas...');

  // Executar verificação a cada minuto
  setInterval(async () => {
    const now = new Date();

    const searches = Array.from(scheduledSearches.values());
    for (const search of searches) {
      if (!search.isActive) continue;
      if (now >= search.nextRun) {
        await executeScheduledSearch(search);
      }
    }
  }, 60 * 1000); // 1 minuto

  console.log('[SearchScheduler] Agendador iniciado');
}

/**
 * Para o agendador
 */
export function stopScheduler(): void {
  console.log('[SearchScheduler] Parando agendador de buscas...');
  // Em uma implementação real, você cancelaria os intervalos
}
