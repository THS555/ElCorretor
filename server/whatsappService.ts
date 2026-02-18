import twilio from 'twilio';

/**
 * Serviço de envio de mensagens WhatsApp via Twilio
 */

interface WhatsAppMessage {
  to: string; // Número com código de país: +55 11 99999-9999
  propertyTitle: string;
  propertyPrice: number;
  propertyType: string;
  propertyArea: number;
  propertyBedrooms?: number;
  propertyBathrooms?: number;
  propertyLocation: string;
  propertyLink?: string;
}

interface WhatsAppConfig {
  accountSid: string;
  authToken: string;
  fromNumber: string; // Número Twilio WhatsApp
}

let twilioClient: ReturnType<typeof twilio> | null = null;

/**
 * Inicializar cliente Twilio
 */
export function initTwilio(config: WhatsAppConfig) {
  twilioClient = twilio(config.accountSid, config.authToken);
}

/**
 * Formatar mensagem de imóvel
 */
function formatPropertyMessage(message: WhatsAppMessage): string {
  const emoji = {
    casa: '🏠',
    apartamento: '🏢',
    terreno: '🏞️',
    comercial: '🏪',
  };

  const typeEmoji = emoji[message.propertyType as keyof typeof emoji] || '🏠';

  const bedrooms = message.propertyBedrooms ? `\n🛏️ ${message.propertyBedrooms} Dormitórios` : '';
  const bathrooms = message.propertyBathrooms ? `\n🚿 ${message.propertyBathrooms} Banheiros` : '';

  return `${typeEmoji} *${message.propertyTitle}*

💰 R$ ${message.propertyPrice.toLocaleString('pt-BR')}
📐 ${message.propertyArea} m²${bedrooms}${bathrooms}
📍 ${message.propertyLocation}

Interessado? Clique no link para mais detalhes:
${message.propertyLink || 'https://elcorretor.app'}

ElCorretor - Seu App de Imóveis 🎯`;
}

/**
 * Enviar mensagem WhatsApp
 */
export async function sendWhatsAppMessage(
  config: WhatsAppConfig,
  message: WhatsAppMessage
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    if (!twilioClient) {
      initTwilio(config);
    }

    if (!twilioClient) {
      return {
        success: false,
        error: 'Cliente Twilio não inicializado',
      };
    }

    // Formatar número (remover caracteres especiais)
    const toNumber = `whatsapp:${message.to.replace(/\D/g, '')}`;
    const fromNumber = `whatsapp:${config.fromNumber.replace(/\D/g, '')}`;

    // Enviar mensagem
    const result = await twilioClient.messages.create({
      body: formatPropertyMessage(message),
      from: fromNumber,
      to: toNumber,
    });

    return {
      success: true,
      messageId: result.sid,
    };
  } catch (error) {
    console.error('[WhatsApp Service] Erro ao enviar mensagem:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

/**
 * Enviar mensagem para múltiplos números
 */
export async function sendWhatsAppBulk(
  config: WhatsAppConfig,
  numbers: string[],
  message: Omit<WhatsAppMessage, 'to'>
): Promise<{ success: number; failed: number; errors: string[] }> {
  const errors: string[] = [];
  let success = 0;
  let failed = 0;

  for (const number of numbers) {
    const result = await sendWhatsAppMessage(config, {
      ...message,
      to: number,
    });

    if (result.success) {
      success++;
    } else {
      failed++;
      errors.push(`${number}: ${result.error}`);
    }
  }

  return { success, failed, errors };
}

/**
 * Validar número de telefone
 */
export function validatePhoneNumber(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length >= 10 && cleaned.length <= 15;
}
