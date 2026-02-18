/**
 * Agendador em Background para Buscas de Leads
 * Executa buscas agendadas periodicamente e dispara notificações
 * 
 * Nota: Requer Redis para Bull/BullMQ
 * Instalação: pnpm add bull redis
 */

import { notifyOwner } from './_core/notification';

interface ScheduledSearchJob {
  id: number;
  userId: number;
  name: string;
  sources: string[];
  keywords: string[];
  cities: string[];
  frequency: 'daily' | 'weekly' | 'monthly';
  notifyOnResults: boolean;
}

interface SearchResult {
  source: string;
  leadsFound: number;
  leads: any[];
  timestamp: Date;
  status: 'success' | 'failed';
  error?: string;
}

/**
 * Inicializar agendador de buscas
 * Em produção, use Bull/BullMQ com Redis
 * Para desenvolvimento, use agendamento em memória
 */
export class BackgroundScheduler {
  private scheduledJobs: Map<number, NodeJS.Timeout> = new Map();
  private isRunning = false;

  /**
   * Iniciar agendador
   */
  async start() {
    if (this.isRunning) {
      console.log('[Scheduler] Agendador já está rodando');
      return;
    }

    this.isRunning = true;
    console.log('[Scheduler] Agendador iniciado com sucesso');

    // Em produção, conectar ao Redis e Bull
    // this.initBullQueues();

    // Para desenvolvimento, usar agendamento em memória
    this.scheduleMemoryJobs();
  }

  /**
   * Parar agendador
   */
  async stop() {
    this.scheduledJobs.forEach((timer) => clearInterval(timer));
    this.scheduledJobs.clear();
    this.isRunning = false;
    console.log('[Scheduler] Agendador parado');
  }

  /**
   * Registrar nova busca agendada
   */
  registerScheduledSearch(job: ScheduledSearchJob) {
    console.log(`[Scheduler] Registrando busca agendada: ${job.name} (ID: ${job.id})`);

    // Calcular intervalo
    const interval = this.getIntervalMs(job.frequency);

    // Agendar execução
    const timer: NodeJS.Timeout = setInterval(async () => {
      await this.executeSearch(job);
    }, interval);

    this.scheduledJobs.set(job.id, timer);

    // Executar primeira vez imediatamente
    setTimeout(() => this.executeSearch(job), 1000);
  }

  /**
   * Cancelar busca agendada
   */
  cancelScheduledSearch(jobId: number) {
    const timer = this.scheduledJobs.get(jobId);
    if (timer) {
      clearTimeout(timer);
      this.scheduledJobs.delete(jobId);
      console.log(`[Scheduler] Busca agendada ${jobId} cancelada`);
    }
  }

  /**
   * Executar busca
   */
  private async executeSearch(job: ScheduledSearchJob) {
    console.log(`[Scheduler] Executando busca: ${job.name}`);

    try {
      const results: SearchResult[] = [];
      let totalLeads = 0;

      // Executar buscas em cada fonte
      for (const source of job.sources) {
        const result = await this.searchSource(source, job.keywords, job.cities);
        results.push(result);
        totalLeads += result.leadsFound;
      }

      // Notificar se encontrou leads
      if (job.notifyOnResults && totalLeads > 0) {
        await notifyOwner({
          title: `🎯 Novos Leads Encontrados: ${job.name}`,
          content: `Busca agendada "${job.name}" encontrou ${totalLeads} leads em ${results.length} fontes.\n\nFontes:\n${results.map((r) => `- ${r.source}: ${r.leadsFound} leads`).join('\n')}`,
        });
      }

      console.log(`[Scheduler] Busca concluída: ${job.name} - ${totalLeads} leads encontrados`);
    } catch (error) {
      console.error(`[Scheduler] Erro ao executar busca ${job.name}:`, error);

      // Notificar erro
      await notifyOwner({
        title: `❌ Erro na Busca Agendada: ${job.name}`,
        content: `Erro ao executar busca agendada "${job.name}":\n\n${error instanceof Error ? error.message : String(error)}`,
      });
    }
  }

  /**
   * Buscar em uma fonte específica
   */
  private async searchSource(source: string, keywords: string[], cities: string[]): Promise<SearchResult> {
    try {
      // Simulação de busca
      // Em produção, chamar os módulos de scraping reais
      const leadsCount = Math.floor(Math.random() * 20) + 1;

      return {
        source,
        leadsFound: leadsCount,
        leads: Array(leadsCount)
          .fill(null)
          .map((_, i) => ({
            id: `${source}-${Date.now()}-${i}`,
            name: `Lead ${i + 1}`,
            source,
            foundAt: new Date(),
          })),
        timestamp: new Date(),
        status: 'success',
      };
    } catch (error) {
      return {
        source,
        leadsFound: 0,
        leads: [],
        timestamp: new Date(),
        status: 'failed',
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * Converter frequência para milissegundos
   */
  private getIntervalMs(frequency: 'daily' | 'weekly' | 'monthly'): number {
    switch (frequency) {
      case 'daily':
        return 24 * 60 * 60 * 1000; // 24 horas
      case 'weekly':
        return 7 * 24 * 60 * 60 * 1000; // 7 dias
      case 'monthly':
        return 30 * 24 * 60 * 60 * 1000; // 30 dias
      default:
        return 24 * 60 * 60 * 1000;
    }
  }

  /**
   * Agendar jobs em memória (desenvolvimento)
   */
  private scheduleMemoryJobs() {
    // Exemplo de job agendado
    console.log('[Scheduler] Agendador em memória iniciado (desenvolvimento)');
    console.log('[Scheduler] Para produção, use Bull/BullMQ com Redis');
  }

  /**
   * Inicializar Bull queues (produção)
   * Requer Redis instalado e rodando
   */
  private async initBullQueues() {
    try {
      // Importar Bull apenas se disponível
      // const Bull = require('bull');
      // const queue = new Bull('search-leads', {
      //   redis: {
      //     host: process.env.REDIS_HOST || 'localhost',
      //     port: parseInt(process.env.REDIS_PORT || '6379'),
      //   },
      // });

      // queue.process(async (job) => {
      //   console.log(`[Bull] Processando job: ${job.id}`);
      //   await this.executeSearch(job.data);
      // });

      // queue.on('completed', (job) => {
      //   console.log(`[Bull] Job completado: ${job.id}`);
      // });

      // queue.on('failed', (job, err) => {
      //   console.error(`[Bull] Job falhou: ${job.id}`, err);
      // });

      console.log('[Scheduler] Bull/BullMQ não configurado (use em produção com Redis)');
    } catch (error) {
      console.warn('[Scheduler] Bull/BullMQ não disponível, usando agendador em memória');
    }
  }

  /**
   * Obter status do agendador
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      activeJobs: this.scheduledJobs.size,
      jobs: Array.from(this.scheduledJobs.keys()),
    };
  }
}

// Exportar instância única
export const backgroundScheduler = new BackgroundScheduler();
