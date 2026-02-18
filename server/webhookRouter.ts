/**
 * Router tRPC para Webhooks
 * Endpoints para receber notificações em tempo real
 */

import { router, publicProcedure } from './_core/trpc';
import { z } from 'zod';
import {
  handlePipedriveWebhook,
  handleRDStationWebhook,
  handleWhatsAppWebhook,
  validateWebhookSignature,
  logWebhookEvent,
} from './webhookHandler';

export const webhookRouter = router({
  /**
   * Receber webhook do Pipedrive
   * POST /api/trpc/webhook.pipedrive
   */
  pipedrive: publicProcedure
    .input(
      z.object({
        event: z.string(),
        data: z.any(),
        signature: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Validar assinatura (opcional, depende da configuração do Pipedrive)
        if (input.signature) {
          const isValid = validateWebhookSignature(
            JSON.stringify(input.data),
            input.signature,
            process.env.PIPEDRIVE_WEBHOOK_SECRET || 'secret'
          );

          if (!isValid) {
            throw new Error('Assinatura do webhook inválida');
          }
        }

        // Processar webhook
        const result = await handlePipedriveWebhook({
          event: input.event,
          data: input.data,
        });

        // Registrar evento
        await logWebhookEvent({
          id: `pipedrive-${Date.now()}`,
          source: 'pipedrive',
          event: input.event,
          payload: input.data,
          processed: true,
          createdAt: new Date(),
        });

        return {
          success: true,
          message: 'Webhook Pipedrive processado com sucesso',
          data: result,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro ao processar webhook Pipedrive';
        console.error('Erro webhook Pipedrive:', error);
        return {
          success: false,
          message: errorMessage,
        };
      }
    }),

  /**
   * Receber webhook do RD Station
   * POST /api/trpc/webhook.rdstation
   */
  rdstation: publicProcedure
    .input(
      z.object({
        event: z.string(),
        data: z.any(),
        signature: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Validar assinatura
        if (input.signature) {
          const isValid = validateWebhookSignature(
            JSON.stringify(input.data),
            input.signature,
            process.env.RDSTATION_WEBHOOK_SECRET || 'secret'
          );

          if (!isValid) {
            throw new Error('Assinatura do webhook inválida');
          }
        }

        // Processar webhook
        const result = await handleRDStationWebhook({
          event: input.event,
          data: input.data,
        });

        // Registrar evento
        await logWebhookEvent({
          id: `rdstation-${Date.now()}`,
          source: 'rdstation',
          event: input.event,
          payload: input.data,
          processed: true,
          createdAt: new Date(),
        });

        return {
          success: true,
          message: 'Webhook RD Station processado com sucesso',
          data: result,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro ao processar webhook RD Station';
        console.error('Erro webhook RD Station:', error);
        return {
          success: false,
          message: errorMessage,
        };
      }
    }),

  /**
   * Receber webhook do WhatsApp
   * POST /api/trpc/webhook.whatsapp
   */
  whatsapp: publicProcedure
    .input(
      z.object({
        event: z.string(),
        data: z.any(),
        signature: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Validar assinatura
        if (input.signature) {
          const isValid = validateWebhookSignature(
            JSON.stringify(input.data),
            input.signature,
            process.env.WHATSAPP_WEBHOOK_SECRET || 'secret'
          );

          if (!isValid) {
            throw new Error('Assinatura do webhook inválida');
          }
        }

        // Processar webhook
        const result = await handleWhatsAppWebhook({
          event: input.event,
          data: input.data,
        });

        // Registrar evento
        await logWebhookEvent({
          id: `whatsapp-${Date.now()}`,
          source: 'whatsapp',
          event: input.event,
          payload: input.data,
          processed: true,
          createdAt: new Date(),
        });

        return {
          success: true,
          message: 'Webhook WhatsApp processado com sucesso',
          data: result,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro ao processar webhook WhatsApp';
        console.error('Erro webhook WhatsApp:', error);
        return {
          success: false,
          message: errorMessage,
        };
      }
    }),

  /**
   * Listar URLs dos webhooks para configurar nos serviços
   */
  getWebhookUrls: publicProcedure.query(async () => {
    const baseUrl = process.env.VITE_APP_URL || 'https://seu-dominio.com';

    return {
      pipedrive: `${baseUrl}/api/trpc/webhook.pipedrive`,
      rdstation: `${baseUrl}/api/trpc/webhook.rdstation`,
      whatsapp: `${baseUrl}/api/trpc/webhook.whatsapp`,
      instructions: {
        pipedrive: 'Vá para Pipedrive > Settings > Webhooks e adicione a URL acima',
        rdstation: 'Vá para RD Station > Integrações > Webhooks e adicione a URL acima',
        whatsapp: 'Configure em Facebook App > WhatsApp > Configuration > Webhooks',
      },
    };
  }),
});
