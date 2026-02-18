import { useState } from 'react';
import { trpc } from '@/lib/trpc';

/**
 * Hook para enviar mensagens WhatsApp
 */

export function useWhatsApp() {
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendPropertyMessage = async (
    phoneNumber: string,
    propertyData: {
      title: string;
      price: number;
      type: string;
      area: number;
      bedrooms?: number;
      bathrooms?: number;
      location: string;
      link?: string;
    }
  ) => {
    setIsSending(true);
    setError(null);

    try {
      const result = await trpc.whatsapp.sendPropertyMessage.useMutation().mutateAsync({
        phoneNumber,
        propertyTitle: propertyData.title,
        propertyPrice: propertyData.price,
        propertyType: propertyData.type,
        propertyArea: propertyData.area,
        propertyBedrooms: propertyData.bedrooms,
        propertyBathrooms: propertyData.bathrooms,
        propertyLocation: propertyData.location,
        propertyLink: propertyData.link,
      });

      if (!result.success) {
        setError(result.message);
        return { success: false, message: result.message };
      }

      return { success: true, message: result.message, messageId: result.messageId };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setIsSending(false);
    }
  };

  const sendBulkMessages = async (
    phoneNumbers: string[],
    propertyData: {
      title: string;
      price: number;
      type: string;
      area: number;
      bedrooms?: number;
      bathrooms?: number;
      location: string;
      link?: string;
    }
  ) => {
    setIsSending(true);
    setError(null);

    try {
      const result = await trpc.whatsapp.sendBulkMessages.useMutation().mutateAsync({
        phoneNumbers,
        propertyTitle: propertyData.title,
        propertyPrice: propertyData.price,
        propertyType: propertyData.type,
        propertyArea: propertyData.area,
        propertyBedrooms: propertyData.bedrooms,
        propertyBathrooms: propertyData.bathrooms,
        propertyLocation: propertyData.location,
        propertyLink: propertyData.link,
      });

      return {
        success: result.success,
        message: result.message,
        stats: result.stats,
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      return { success: false, message: errorMessage, stats: { success: 0, failed: phoneNumbers.length, errors: [] } };
    } finally {
      setIsSending(false);
    }
  };

  return {
    isSending,
    error,
    sendPropertyMessage,
    sendBulkMessages,
  };
}
