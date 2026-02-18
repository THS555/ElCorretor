/**
 * Integração Real com Pipedrive CRM
 * Busca deals e contatos que correspondem a imóveis
 */

export interface PipedriveLead {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  dealTitle: string;
  dealValue: number;
  dealStage: string;
  propertyType: string;
  location: string;
  source: 'pipedrive';
  foundAt: Date;
  dealUrl: string;
}

/**
 * Buscar leads no Pipedrive
 */
export async function fetchPipedriveLeads(apiToken: string): Promise<PipedriveLead[]> {
  if (!apiToken || apiToken.trim().length === 0) {
    throw new Error('Pipedrive API Token não fornecido');
  }

  try {
    const leads: PipedriveLead[] = [];

    // Buscar deals com palavras-chave de imóvel
    const deals = await fetchPipedriveDeals(apiToken);

    // Buscar contatos
    const persons = await fetchPipedrivePeople(apiToken);

    // Processar deals
    for (const deal of deals) {
      if (isPropertyDeal(deal)) {
        const person = persons.find((p) => p.id === deal.person_id);

        const lead: PipedriveLead = {
          id: `pipedrive_${deal.id}`,
          name: person?.name || deal.person?.name || 'Contato Pipedrive',
          email: person?.email?.[0]?.value,
          phone: person?.phone?.[0]?.value,
          dealTitle: deal.title,
          dealValue: deal.value || 0,
          dealStage: deal.stage?.name || 'Sem estágio',
          propertyType: extractPropertyType(deal.title),
          location: extractLocation(deal.title),
          source: 'pipedrive',
          foundAt: new Date(deal.add_time),
          dealUrl: `https://app.pipedrive.com/deals/${deal.id}`,
        };

        leads.push(lead);
      }
    }

    return leads;
  } catch (error) {
    console.error('[PipedriveIntegration] Error:', error);
    throw new Error(`Erro ao buscar leads do Pipedrive: ${error}`);
  }
}

/**
 * Buscar deals do Pipedrive
 */
async function fetchPipedriveDeals(apiToken: string): Promise<any[]> {
  const response = await fetch('https://api.pipedrive.com/v1/deals?api_token=' + apiToken, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Pipedrive API error: ${response.status}`);
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error || 'Erro ao buscar deals');
  }

  return data.data || [];
}

/**
 * Buscar pessoas/contatos do Pipedrive
 */
async function fetchPipedrivePeople(apiToken: string): Promise<any[]> {
  const response = await fetch('https://api.pipedrive.com/v1/persons?api_token=' + apiToken, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Pipedrive API error: ${response.status}`);
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error || 'Erro ao buscar pessoas');
  }

  return data.data || [];
}

/**
 * Verificar se deal é sobre imóvel
 */
function isPropertyDeal(deal: any): boolean {
  const propertyKeywords = ['casa', 'terreno', 'sítio', 'chácara', 'apartamento', 'imóvel', 'propriedade'];
  const title = (deal.title || '').toLowerCase();

  return propertyKeywords.some((keyword) => title.includes(keyword));
}

/**
 * Extrair tipo de propriedade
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
 * Extrair localização
 */
function extractLocation(text: string): string {
  const locations = ['nova santa rita', 'gravataí', 'alvorada', 'viamão', 'porto alegre'];

  for (const location of locations) {
    if (text.toLowerCase().includes(location)) {
      return location;
    }
  }

  return 'não especificada';
}

/**
 * Instruções para configurar Pipedrive
 */
export const PIPEDRIVE_SETUP_INSTRUCTIONS = `
Para integrar com Pipedrive:

1. Acessar Settings > API
2. Gerar novo API Token
3. Copiar o token
4. Colar em Configuração de APIs > Pipedrive
5. Pronto! Agora você pode buscar leads do Pipedrive

Endpoints utilizados:
- GET /deals - Buscar todos os deals
- GET /persons - Buscar todos os contatos
- GET /deals/{id} - Detalhes de um deal específico
`;
