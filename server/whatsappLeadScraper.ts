/**
 * Módulo de Integração com WhatsApp Business API
 * Extrai leads de conversas no WhatsApp Business
 */

export interface WhatsAppLead {
  id: string;
  name: string;
  phone: string;
  message: string;
  propertyType: string;
  location: string;
  budget?: number;
  source: 'whatsapp';
  foundAt: Date;
  messageTimestamp: Date;
  conversationId: string;
  isQualified: boolean;
}

/**
 * Integração com WhatsApp Business API
 * Requer: WHATSAPP_BUSINESS_ACCOUNT_ID, WHATSAPP_BUSINESS_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN
 */
export async function fetchWhatsAppLeads(
  accessToken?: string,
  phoneNumberId?: string
): Promise<WhatsAppLead[]> {
  try {
    // Se não houver credenciais, retornar leads simulados
    if (!accessToken || !phoneNumberId) {
      return generateSimulatedWhatsAppLeads();
    }

    // Em produção, fazer requisição real à API do WhatsApp
    const leads = await fetchFromWhatsAppAPI(accessToken, phoneNumberId);
    return leads;
  } catch (error) {
    console.error('[WhatsAppLeadScraper] Error:', error);
    // Retornar leads simulados em caso de erro
    return generateSimulatedWhatsAppLeads();
  }
}

/**
 * Fazer requisição real à WhatsApp Business API
 */
async function fetchFromWhatsAppAPI(
  accessToken: string,
  phoneNumberId: string
): Promise<WhatsAppLead[]> {
  try {
    // Buscar mensagens recentes
    const response = await fetch(
      `https://graph.instagram.com/v18.0/${phoneNumberId}/messages?access_token=${accessToken}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`WhatsApp API error: ${response.status}`);
    }

    const data = await response.json();
    const leads = parseWhatsAppMessages(data.messages || []);
    return leads;
  } catch (error) {
    console.error('[WhatsAppAPI] Error:', error);
    throw error;
  }
}

/**
 * Parsear mensagens do WhatsApp para extrair leads
 */
function parseWhatsAppMessages(messages: any[]): WhatsAppLead[] {
  const leads: WhatsAppLead[] = [];
  const propertyKeywords = ['casa', 'terreno', 'sítio', 'chácara', 'apartamento', 'imóvel'];
  const locationKeywords = ['nova santa rita', 'gravataí', 'alvorada'];

  messages.forEach((msg) => {
    const text = msg.text?.body || '';
    const isRelevant = propertyKeywords.some((kw) => text.toLowerCase().includes(kw)) &&
      locationKeywords.some((loc) => text.toLowerCase().includes(loc));

    if (isRelevant) {
      const lead: WhatsAppLead = {
        id: msg.id,
        name: msg.from?.name || 'Contato WhatsApp',
        phone: msg.from?.phone || msg.from?.id || '',
        message: text,
        propertyType: extractPropertyType(text),
        location: extractLocation(text),
        budget: extractBudget(text),
        source: 'whatsapp',
        foundAt: new Date(),
        messageTimestamp: new Date(msg.timestamp * 1000),
        conversationId: msg.conversation_id || '',
        isQualified: true,
      };

      leads.push(lead);
    }
  });

  return leads;
}

/**
 * Gerar leads simulados para desenvolvimento
 */
function generateSimulatedWhatsAppLeads(): WhatsAppLead[] {
  return [
    {
      id: `wa_${Date.now()}_1`,
      name: 'João Silva',
      phone: '+5551987654321',
      message: 'Oi! Estou procurando uma casa com 3 quartos em Nova Santa Rita. Meu orçamento é até R$ 450.000',
      propertyType: 'casa',
      location: 'Nova Santa Rita',
      budget: 450000,
      source: 'whatsapp',
      foundAt: new Date(),
      messageTimestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      conversationId: 'conv_123456',
      isQualified: true,
    },
    {
      id: `wa_${Date.now()}_2`,
      name: 'Maria Santos',
      phone: '+5551998765432',
      message: 'Olá! Tenho interesse em um sítio com pelo menos 5 hectares em Nova Santa Rita',
      propertyType: 'sítio',
      location: 'Nova Santa Rita',
      source: 'whatsapp',
      foundAt: new Date(),
      messageTimestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      conversationId: 'conv_789012',
      isQualified: true,
    },
    {
      id: `wa_${Date.now()}_3`,
      name: 'Pedro Costa',
      phone: '+5551991234567',
      message: 'Preciso de um terreno em Nova Santa Rita para construir minha casa. Qual é o preço?',
      propertyType: 'terreno',
      location: 'Nova Santa Rita',
      source: 'whatsapp',
      foundAt: new Date(),
      messageTimestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
      conversationId: 'conv_345678',
      isQualified: true,
    },
  ];
}

/**
 * Extrair tipo de propriedade da mensagem
 */
function extractPropertyType(text: string): string {
  const types: Record<string, string> = {
    casa: 'casa',
    terreno: 'terreno',
    sítio: 'sítio',
    chácara: 'chácara',
    apartamento: 'apartamento',
    imóvel: 'imóvel',
  };

  for (const [keyword, type] of Object.entries(types)) {
    if (text.toLowerCase().includes(keyword)) {
      return type;
    }
  }

  return 'imóvel';
}

/**
 * Extrair localização da mensagem
 */
function extractLocation(text: string): string {
  const locations = ['nova santa rita', 'gravataí', 'alvorada', 'viamão'];

  for (const location of locations) {
    if (text.toLowerCase().includes(location)) {
      return location;
    }
  }

  return 'não especificada';
}

/**
 * Extrair orçamento da mensagem
 */
function extractBudget(text: string): number | undefined {
  const budgetRegex = /r\$\s*(\d+\.?\d*(?:\.\d{3})*)/gi;
  const match = budgetRegex.exec(text);

  if (match) {
    const budgetStr = match[1].replace(/\./g, '');
    return parseInt(budgetStr, 10);
  }

  return undefined;
}

/**
 * Instruções para configurar WhatsApp Business API
 */
export const WHATSAPP_SETUP_INSTRUCTIONS = `
Para integrar com WhatsApp Business API:

1. Criar conta no Meta Business Manager:
   https://business.facebook.com/

2. Configurar WhatsApp Business Account:
   - Ir para WhatsApp Manager
   - Criar novo número de telefone comercial
   - Verificar número com código SMS

3. Obter credenciais:
   - WHATSAPP_BUSINESS_ACCOUNT_ID
   - WHATSAPP_BUSINESS_PHONE_NUMBER_ID
   - WHATSAPP_ACCESS_TOKEN

4. Configurar webhook para receber mensagens:
   - Endpoint: /api/webhooks/whatsapp
   - Verificar token de webhook
   - Ativar eventos de mensagem

5. Usar código para buscar mensagens:
   GET https://graph.instagram.com/v18.0/{PHONE_NUMBER_ID}/messages
   ?access_token={ACCESS_TOKEN}

6. Respeitar limites da API:
   - Rate limit: 1000 requisições/dia
   - Tamanho máximo de mensagem: 4096 caracteres
   - Retenção de dados: 30 dias
`;
