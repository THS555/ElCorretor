import { z } from 'zod';
import { protectedProcedure, router } from './_core/trpc';
import {
  getAutomationConfig,
  updateAutomationConfig,
  notifyNewLead,
  notifyNewProperty,
  notifyNewSchedule,
  notifyHighProbabilityLead,
} from './automationService';

export const automationRouter = router({
  /**
   * Obter configuração de automações
   */
  getConfig: protectedProcedure.query(async () => {
    const config = getAutomationConfig();
    return {
      success: true,
      config,
    };
  }),

  /**
   * Atualizar configuração de automações
   */
  updateConfig: protectedProcedure
    .input(
      z.object({
        newLeadsEnabled: z.boolean().optional(),
        newPropertiesEnabled: z.boolean().optional(),
        newSchedulesEnabled: z.boolean().optional(),
        notifyTopic: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const config = updateAutomationConfig(input);
      return {
        success: true,
        message: '✅ Configuração de automações atualizada',
        config,
      };
    }),

  /**
   * Enviar notificação de novo lead (chamado quando um lead é criado)
   */
  triggerNewLead: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        source: z.string(),
        budget: z.number().optional(),
        propertyType: z.string().optional(),
        city: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await notifyNewLead(input);
      return {
        success: result.success,
        message: result.success
          ? '✅ Notificação de novo lead enviada'
          : `❌ Erro: ${result.error}`,
      };
    }),

  /**
   * Enviar notificação de novo imóvel (chamado quando um imóvel é criado)
   */
  triggerNewProperty: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        price: z.number(),
        type: z.string(),
        area: z.number(),
        bedrooms: z.number().optional(),
        bathrooms: z.number().optional(),
        location: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await notifyNewProperty(input);
      return {
        success: result.success,
        message: result.success
          ? '✅ Notificação de novo imóvel enviada'
          : `❌ Erro: ${result.error}`,
      };
    }),

  /**
   * Enviar notificação de novo agendamento (chamado quando um agendamento é criado)
   */
  triggerNewSchedule: protectedProcedure
    .input(
      z.object({
        clientName: z.string(),
        propertyTitle: z.string(),
        visitDate: z.string(),
        visitTime: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await notifyNewSchedule(input);
      return {
        success: result.success,
        message: result.success
          ? '✅ Notificação de novo agendamento enviada'
          : `❌ Erro: ${result.error}`,
      };
    }),

  /**
   * Enviar notificação de lead com alta probabilidade
   */
  triggerHighProbabilityLead: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        probability: z.number().min(0).max(1),
        propertyMatch: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await notifyHighProbabilityLead(input);
      return {
        success: result.success,
        message: result.success
          ? '✅ Notificação de lead com alta probabilidade enviada'
          : `❌ Erro: ${result.error}`,
      };
    }),

  /**
   * Testar automações (enviar notificação de teste)
   */
  testAutomation: protectedProcedure
    .input(
      z.object({
        type: z.enum(['lead', 'property', 'schedule']),
      })
    )
    .mutation(async ({ input }) => {
      try {
        let result;

        switch (input.type) {
          case 'lead':
            result = await notifyNewLead({
              name: 'Teste - João Silva',
              source: 'Facebook',
              budget: 350000,
              propertyType: 'Casa',
              city: 'Nova Santa Rita',
            });
            break;

          case 'property':
            result = await notifyNewProperty({
              title: 'Teste - Casa Moderna em Condomínio',
              price: 450000,
              type: 'casa',
              area: 180,
              bedrooms: 3,
              bathrooms: 2,
              location: 'Floresta dos Ipês - Nova Santa Rita',
            });
            break;

          case 'schedule':
            result = await notifyNewSchedule({
              clientName: 'Teste - Maria Santos',
              propertyTitle: 'Teste - Casa Moderna em Condomínio',
              visitDate: new Date().toLocaleDateString('pt-BR'),
              visitTime: '14:00',
            });
            break;
        }

        return {
          success: result.success,
          message: result.success
            ? `✅ Notificação de teste (${input.type}) enviada com sucesso`
            : `❌ Erro ao enviar notificação de teste: ${result.error}`,
        };
      } catch (error) {
        return {
          success: false,
          message: `❌ Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        };
      }
    }),
});
