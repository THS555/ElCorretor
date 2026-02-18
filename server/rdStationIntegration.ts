/**
 * Integração Real com RD Station CRM
 * Busca contatos que estão buscando imóveis
 */

export interface RDStationLead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  interests: string[];
  propertyType: string;
  location: string;
  source: 'rd_station';
  foundAt: Date;
  leadScore: number;
  leadUrl: string;
}

/**
 * Buscar leads no RD Station
 */
export async function fetchRDStationLeads(apiToken: string): Promise<RDStationLead[]> {
  if (!apiToken || apiToken.trim().length === 0) {
    throw new Error('RD Station API Token não fornecido');
  }

  try {
    const leads: RDStationLead[] = [];

    // Buscar contatos com interesse em imóveis
    const contacts = await fetchRDStationContacts(apiToken);

    // Processar contatos
    for (const contact of contacts) {
      if (isPropertyInterest(contact)) {
        const lead: RDStationLead = {
          id: `rdstation_${contact.id}`,
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          company: contact.company,
          interests: extractInterests(contact),
          propertyType: extractPropertyType(contact),
          location: extractLocation(contact),
          source: 'rd_station',
          foundAt: new Date(contact.created_at),
          leadScore: contact.lead_score || 0,
          leadUrl: `https://app.rdstation.com.br/contacts/${contact.id}`,
        };

        leads.push(lead);
      }
    }

    return leads;
  } catch (error) {
    console.error('[RDStationIntegration] Error:', error);
    throw new Error(`Erro ao buscar leads do RD Station: ${error}`);
  }
}

/**
 * Buscar contatos do RD Station
 */
async function fetchRDStationContacts(apiToken: string): Promise<any[]> {
  const response = await fetch('https://api.rd.services/platform/contacts', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`RD Station API error: ${response.status}`);
  }

  const data = await response.json();

  return data.contacts || [];
}

/**
 * Verificar se contato tem interesse em imóvel
 */
function isPropertyInterest(contact: any): boolean {
  const propertyKeywords = ['casa', 'terreno', 'sítio', 'chácara', 'apartamento', 'imóvel', 'propriedade', 'comprar', 'alugar'];

  // Verificar em campos de interesse
  const interests = contact.interests || [];
  const notes = (contact.notes || '').toLowerCase();
  const name = (contact.name || '').toLowerCase();

  const hasPropertyKeyword = propertyKeywords.some(
    (keyword) => interests.some((i: string) => i.toLowerCase().includes(keyword)) || notes.includes(keyword) || name.includes(keyword)
  );

  return hasPropertyKeyword;
}

/**
 * Extrair interesses
 */
function extractInterests(contact: any): string[] {
  return contact.interests || [];
}

/**
 * Extrair tipo de propriedade
 */
function extractPropertyType(contact: any): string {
  const interests = (contact.interests || []).join(' ').toLowerCase();
  const notes = (contact.notes || '').toLowerCase();
  const text = interests + ' ' + notes;

  const types: Record<string, string> = {
    casa: 'casa',
    terreno: 'terreno',
    sítio: 'sítio',
    chácara: 'chácara',
    apartamento: 'apartamento',
  };

  for (const [keyword, type] of Object.entries(types)) {
    if (text.includes(keyword)) {
      return type;
    }
  }

  return 'imóvel';
}

/**
 * Extrair localização
 */
function extractLocation(contact: any): string {
  const locations = ['nova santa rita', 'gravataí', 'alvorada', 'viamão', 'porto alegre'];
  const text = (contact.notes || '').toLowerCase() + ' ' + (contact.company || '').toLowerCase();

  for (const location of locations) {
    if (text.includes(location)) {
      return location;
    }
  }

  return 'não especificada';
}

/**
 * Instruções para configurar RD Station
 */
export const RD_STATION_SETUP_INSTRUCTIONS = `
Para integrar com RD Station:

1. Acessar Integrações > API
2. Gerar novo API Token
3. Copiar o token
4. Colar em Configuração de APIs > RD Station
5. Pronto! Agora você pode buscar leads do RD Station

Endpoints utilizados:
- GET /platform/contacts - Buscar todos os contatos
- GET /platform/contacts/{id} - Detalhes de um contato

Documentação: https://developers.rdstation.com/pt-BR/reference/autenticacao
`;
