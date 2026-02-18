import { z } from 'zod';
import { protectedProcedure, router } from './_core/trpc';
import { sendNotification, sendNotificationBulk, sendNotificationToTopic, subscribeToTopic } from './firebaseService';

export const notificationsRouter = router({
  /**
   * Enviar notificação para um dispositivo
   */
  sendToDevice: protectedProcedure
    .input(
      z.object({
        deviceToken: z.string(),
        title: z.string(),
        body: z.string(),
        link: z.string().optional(),
        data: z.record(z.string(), z.string()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await sendNotification(input.deviceToken, {
        title: input.title,
        body: input.body,
        link: input.link,
        data: input.data,
      });

      if (result.success) {
        return {
          success: true,
          message: '✅ Notificação enviada com sucesso',
          messageId: result.messageId,
        };
      } else {
        return {
          success: false,
          message: `❌ Erro ao enviar: ${result.error}`,
        };
      }
    }),

  /**
   * Enviar notificação para múltiplos dispositivos
   */
  sendBulk: protectedProcedure
    .input(
      z.object({
        deviceTokens: z.array(z.string()),
        title: z.string(),
        body: z.string(),
        link: z.string().optional(),
        data: z.record(z.string(), z.string()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await sendNotificationBulk(input.deviceTokens, {
        title: input.title,
        body: input.body,
        link: input.link,
        data: input.data,
      });

      return {
        success: result.failed === 0,
        message: `✅ ${result.success} notificações enviadas, ${result.failed} falharam`,
        stats: result,
      };
    }),

  /**
   * Enviar notificação para um tópico
   */
  sendToTopic: protectedProcedure
    .input(
      z.object({
        topic: z.string(),
        title: z.string(),
        body: z.string(),
        link: z.string().optional(),
        data: z.record(z.string(), z.string()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await sendNotificationToTopic(input.topic, {
        title: input.title,
        body: input.body,
        link: input.link,
        data: input.data,
      });

      if (result.success) {
        return {
          success: true,
          message: `✅ Notificação enviada para o tópico "${input.topic}"`,
          messageId: result.messageId,
        };
      } else {
        return {
          success: false,
          message: `❌ Erro ao enviar: ${result.error}`,
        };
      }
    }),

  /**
   * Inscrever dispositivo em tópico
   */
  subscribeTopic: protectedProcedure
    .input(
      z.object({
        deviceTokens: z.array(z.string()),
        topic: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await subscribeToTopic(input.deviceTokens, input.topic);

      if (result.success) {
        return {
          success: true,
          message: `✅ Inscrição no tópico "${input.topic}" realizada com sucesso`,
        };
      } else {
        return {
          success: false,
          message: `❌ Erro ao inscrever: ${result.error}`,
        };
      }
    }),

  /**
   * Notificar sobre novo lead
   */
  notifyNewLead: protectedProcedure
    .input(
      z.object({
        topic: z.string().default('new-leads'),
        leadName: z.string(),
        leadSource: z.string(),
        leadBudget: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await sendNotificationToTopic(input.topic, {
        title: '🎯 Novo Lead Encontrado!',
        body: `${input.leadName} de ${input.leadSource}${input.leadBudget ? ` - Orçamento: R$ ${input.leadBudget.toLocaleString('pt-BR')}` : ''}`,
        link: '/clientes',
        data: {
          type: 'new-lead',
          source: input.leadSource,
        },
      });

      return {
        success: result.success,
        message: result.success ? '✅ Notificação enviada' : `❌ Erro: ${result.error}`,
      };
    }),

  /**
   * Notificar sobre novo imóvel
   */
  notifyNewProperty: protectedProcedure
    .input(
      z.object({
        topic: z.string().default('new-properties'),
        propertyTitle: z.string(),
        propertyPrice: z.number(),
        propertyType: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await sendNotificationToTopic(input.topic, {
        title: '🏠 Novo Imóvel Disponível!',
        body: `${input.propertyTitle} - R$ ${input.propertyPrice.toLocaleString('pt-BR')}`,
        link: '/imoveis',
        data: {
          type: 'new-property',
          propertyType: input.propertyType,
        },
      });

      return {
        success: result.success,
        message: result.success ? '✅ Notificação enviada' : `❌ Erro: ${result.error}`,
      };
    }),

  /**
   * Notificar sobre agendamento confirmado
   */
  notifyScheduleConfirmed: protectedProcedure
    .input(
      z.object({
        topic: z.string().default('schedule-updates'),
        clientName: z.string(),
        propertyTitle: z.string(),
        visitDate: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await sendNotificationToTopic(input.topic, {
        title: '📅 Agendamento Confirmado!',
        body: `Visita em ${input.propertyTitle} com ${input.clientName} em ${input.visitDate}`,
        link: '/agendamentos',
        data: {
          type: 'schedule-confirmed',
        },
      });

      return {
        success: result.success,
        message: result.success ? '✅ Notificação enviada' : `❌ Erro: ${result.error}`,
      };
    }),
});
