import { z } from 'zod';
import { protectedProcedure, router } from './_core/trpc';
import { sendWhatsAppMessage, sendWhatsAppBulk, validatePhoneNumber } from './whatsappService';

export const whatsappRouter = router({
  sendPropertyMessage: protectedProcedure
    .input(
      z.object({
        phoneNumber: z.string(),
        propertyTitle: z.string(),
        propertyPrice: z.number(),
        propertyType: z.string(),
        propertyArea: z.number(),
        propertyBedrooms: z.number().optional(),
        propertyBathrooms: z.number().optional(),
        propertyLocation: z.string(),
        propertyLink: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      // Validar número
      if (!validatePhoneNumber(input.phoneNumber)) {
        return {
          success: false,
          message: '❌ Número de telefone inválido',
        };
      }

      // Verificar se credenciais estão configuradas
      const accountSid = process.env.TWILIO_ACCOUNT_SID;
      const authToken = process.env.TWILIO_AUTH_TOKEN;
      const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER;

      if (!accountSid || !authToken || !fromNumber) {
        return {
          success: false,
          message: '❌ Credenciais do Twilio não configuradas. Configure em Configurações > WhatsApp',
        };
      }

      try {
        const result = await sendWhatsAppMessage(
          { accountSid, authToken, fromNumber },
          {
            to: input.phoneNumber,
            propertyTitle: input.propertyTitle,
            propertyPrice: input.propertyPrice,
            propertyType: input.propertyType,
            propertyArea: input.propertyArea,
            propertyBedrooms: input.propertyBedrooms,
            propertyBathrooms: input.propertyBathrooms,
            propertyLocation: input.propertyLocation,
            propertyLink: input.propertyLink,
          }
        );

        if (result.success) {
          return {
            success: true,
            message: `✅ Mensagem enviada com sucesso para ${input.phoneNumber}`,
            messageId: result.messageId,
          };
        } else {
          return {
            success: false,
            message: `❌ Erro ao enviar: ${result.error}`,
          };
        }
      } catch (error) {
        console.error('[WhatsApp Router] Erro:', error);
        return {
          success: false,
          message: `❌ Erro ao enviar mensagem: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        };
      }
    }),

  sendBulkMessages: protectedProcedure
    .input(
      z.object({
        phoneNumbers: z.array(z.string()),
        propertyTitle: z.string(),
        propertyPrice: z.number(),
        propertyType: z.string(),
        propertyArea: z.number(),
        propertyBedrooms: z.number().optional(),
        propertyBathrooms: z.number().optional(),
        propertyLocation: z.string(),
        propertyLink: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const accountSid = process.env.TWILIO_ACCOUNT_SID;
      const authToken = process.env.TWILIO_AUTH_TOKEN;
      const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER;

      if (!accountSid || !authToken || !fromNumber) {
        return {
          success: false,
          message: '❌ Credenciais do Twilio não configuradas',
          stats: { success: 0, failed: input.phoneNumbers.length, errors: [] },
        };
      }

      try {
        const result = await sendWhatsAppBulk(
          { accountSid, authToken, fromNumber },
          input.phoneNumbers,
          {
            propertyTitle: input.propertyTitle,
            propertyPrice: input.propertyPrice,
            propertyType: input.propertyType,
            propertyArea: input.propertyArea,
            propertyBedrooms: input.propertyBedrooms,
            propertyBathrooms: input.propertyBathrooms,
            propertyLocation: input.propertyLocation,
            propertyLink: input.propertyLink,
          }
        );

        return {
          success: result.failed === 0,
          message: `✅ ${result.success} mensagens enviadas, ${result.failed} falharam`,
          stats: result,
        };
      } catch (error) {
        return {
          success: false,
          message: `❌ Erro ao enviar mensagens: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
          stats: { success: 0, failed: input.phoneNumbers.length, errors: [] },
        };
      }
    }),
});
