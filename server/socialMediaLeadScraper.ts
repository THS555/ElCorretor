/**
 * Social Media Lead Scraper
 * Integração com Facebook/Instagram Graph API para buscar leads
 * 
 * Variáveis de ambiente necessárias:
 * - FACEBOOK_APP_ID: ID da aplicação Facebook
 * - FACEBOOK_APP_SECRET: Chave secreta da aplicação
 * - FACEBOOK_ACCESS_TOKEN: Token de acesso para fazer requisições
 */

import axios from 'axios';

interface SocialMediaLead {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  platform: 'facebook' | 'instagram';
  message: string;
  url: string;
  timestamp: number;
  location?: string;
  keywords: string[];
}

interface SearchCriteria {
  keywords: string[];
  cities: string[];
  platform: 'facebook' | 'instagram' | 'all';
}

const FACEBOOK_GRAPH_API_URL = 'https://graph.instagram.com/v18.0';
const FACEBOOK_GRAPH_API_V2_URL = 'https://graph.facebook.com/v18.0';

/**
 * Buscar leads em redes sociais usando Graph API
 * @param criteria Critérios de busca (palavras-chave, cidades, plataforma)
 * @returns Array de leads encontrados
 */
export async function searchSocialMediaLeads(criteria: SearchCriteria): Promise<SocialMediaLead[]> {
  const accessToken = process.env.FACEBOOK_ACCESS_TOKEN;
  
  if (!accessToken) {
    console.warn('FACEBOOK_ACCESS_TOKEN não configurado. Retornando leads vazios.');
    return [];
  }

  const leads: SocialMediaLead[] = [];

  try {
    // Buscar em Facebook
    if (criteria.platform === 'facebook' || criteria.platform === 'all') {
      const facebookLeads = await searchFacebookLeads(criteria, accessToken);
      leads.push(...facebookLeads);
    }

    // Buscar em Instagram
    if (criteria.platform === 'instagram' || criteria.platform === 'all') {
      const instagramLeads = await searchInstagramLeads(criteria, accessToken);
      leads.push(...instagramLeads);
    }

    return leads;
  } catch (error) {
    console.error('Erro ao buscar leads em redes sociais:', error);
    return [];
  }
}

/**
 * Buscar leads no Facebook usando Graph API
 */
async function searchFacebookLeads(
  criteria: SearchCriteria,
  accessToken: string
): Promise<SocialMediaLead[]> {
  const leads: SocialMediaLead[] = [];

  try {
    // Construir query de busca
    const searchQuery = buildSearchQuery(criteria);
    
    // Buscar posts públicos com as palavras-chave
    const response = await axios.get(`${FACEBOOK_GRAPH_API_V2_URL}/ig_hashtag_search`, {
      params: {
        user_id: process.env.FACEBOOK_BUSINESS_ACCOUNT_ID,
        fields: 'id,name',
        access_token: accessToken,
      },
    });

    // Processar resultados
    if (response.data.data && Array.isArray(response.data.data)) {
      for (const hashtag of response.data.data) {
        const postsResponse = await axios.get(
          `${FACEBOOK_GRAPH_API_URL}/${hashtag.id}/recent_media`,
          {
            params: {
              fields: 'id,caption,media_type,timestamp,like_count,comments_count',
              access_token: accessToken,
            },
          }
        );

        if (postsResponse.data.data) {
          for (const post of postsResponse.data.data) {
            // Verificar se o post contém palavras-chave
            if (post.caption && matchesKeywords(post.caption, criteria.keywords)) {
              leads.push({
                id: `fb_${post.id}`,
                name: 'Facebook User',
                platform: 'facebook',
                message: post.caption || '',
                url: `https://facebook.com/posts/${post.id}`,
                timestamp: new Date(post.timestamp).getTime(),
                keywords: extractKeywords(post.caption, criteria.keywords),
              });
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Erro ao buscar leads no Facebook:', error);
  }

  return leads;
}

/**
 * Buscar leads no Instagram usando Graph API
 */
async function searchInstagramLeads(
  criteria: SearchCriteria,
  accessToken: string
): Promise<SocialMediaLead[]> {
  const leads: SocialMediaLead[] = [];

  try {
    // Buscar hashtags relacionadas
    const hashtagsToSearch = criteria.keywords.map(kw => kw.toLowerCase());

    for (const hashtag of hashtagsToSearch) {
      // Buscar hashtag
      const hashtagResponse = await axios.get(`${FACEBOOK_GRAPH_API_URL}/ig_hashtag_search`, {
        params: {
          user_id: process.env.FACEBOOK_BUSINESS_ACCOUNT_ID,
          fields: 'id,name',
          access_token: accessToken,
        },
      });

      if (hashtagResponse.data.data && hashtagResponse.data.data.length > 0) {
        const hashtagId = hashtagResponse.data.data[0].id;

        // Buscar posts recentes com essa hashtag
        const postsResponse = await axios.get(
          `${FACEBOOK_GRAPH_API_URL}/${hashtagId}/recent_media`,
          {
            params: {
              fields: 'id,caption,media_type,timestamp,like_count,comments_count,from',
              access_token: accessToken,
            },
          }
        );

        if (postsResponse.data.data) {
          for (const post of postsResponse.data.data) {
            // Verificar se o post contém palavras-chave
            if (post.caption && matchesKeywords(post.caption, criteria.keywords)) {
              leads.push({
                id: `ig_${post.id}`,
                name: post.from?.username || 'Instagram User',
                platform: 'instagram',
                message: post.caption || '',
                url: `https://instagram.com/p/${post.id}`,
                timestamp: new Date(post.timestamp).getTime(),
                keywords: extractKeywords(post.caption, criteria.keywords),
              });
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Erro ao buscar leads no Instagram:', error);
  }

  return leads;
}

/**
 * Construir query de busca a partir dos critérios
 */
function buildSearchQuery(criteria: SearchCriteria): string {
  const keywords = criteria.keywords.join(' OR ');
  const cities = criteria.cities.join(' OR ');
  return `(${keywords}) AND (${cities})`;
}

/**
 * Verificar se o texto contém alguma das palavras-chave
 */
function matchesKeywords(text: string, keywords: string[]): boolean {
  const lowerText = text.toLowerCase();
  return keywords.some(keyword => lowerText.includes(keyword.toLowerCase()));
}

/**
 * Extrair palavras-chave encontradas no texto
 */
function extractKeywords(text: string, keywords: string[]): string[] {
  const lowerText = text.toLowerCase();
  return keywords.filter(keyword => lowerText.includes(keyword.toLowerCase()));
}

/**
 * Formatar leads para exibição
 */
export function formatLeadsForDisplay(leads: SocialMediaLead[]) {
  return leads.map(lead => ({
    id: lead.id,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    platform: lead.platform,
    message: lead.message.substring(0, 200) + (lead.message.length > 200 ? '...' : ''),
    url: lead.url,
    timestamp: new Date(lead.timestamp).toLocaleString('pt-BR'),
    location: lead.location,
    keywords: lead.keywords.join(', '),
  }));
}
