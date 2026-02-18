import axios from "axios";
import * as cheerio from "cheerio";

export interface SocialMediaLead {
  name: string;
  email?: string;
  phone?: string;
  platform: "facebook" | "instagram" | "google" | "olx";
  profileUrl: string;
  postUrl?: string;
  content: string;
  city: string;
  budget?: number;
  propertyType?: string;
  bedrooms?: number;
  extractedAt: Date;
}

const PROPERTY_KEYWORDS = [
  "procurando casa", "procurando terreno", "procurando apartamento", "procurando sítio",
  "à venda", "vendo imóvel", "compro casa", "compro terreno", "compro sítio",
  "busco imóvel", "aluguel", "aluga-se", "venda", "financiamento", "imóvel",
  "propriedade", "residência", "moradia", "sítio", "chácara", "fazenda"
];

const CITY_KEYWORDS = {
  "nova santa rita": ["nova santa rita", "nsr", "santa rita", "nova", "santa rita do sul"]
};

function extractLeadInfo(text: string): Partial<SocialMediaLead> {
  const info: Partial<SocialMediaLead> = {};
  const emailMatch = text.match(/[\w\.-]+@[\w\.-]+\.\w+/);
  if (emailMatch) info.email = emailMatch[0];
  const phoneMatch = text.match(/\(?(\d{2})\)?\s?9?\d{4}-?\d{4}/);
  if (phoneMatch) info.phone = phoneMatch[0];
  const bedroomsMatch = text.match(/(\d+)\s*(quartos?|dormitórios?|dorms?)/i);
  if (bedroomsMatch) info.bedrooms = parseInt(bedroomsMatch[1], 10);
  const budgetMatch = text.match(/R\$\s*([\d.,]+)/);
  if (budgetMatch) {
    const budgetStr = budgetMatch[1].replace(/\D/g, "");
    info.budget = parseInt(budgetStr, 10);
  }

  const lowerText = text.toLowerCase();
  if (lowerText.includes("casa")) info.propertyType = "casa";
  else if (lowerText.includes("terreno")) info.propertyType = "terreno";
  else if (lowerText.includes("apartamento")) info.propertyType = "apartamento";
  else if (lowerText.includes("sítio")) info.propertyType = "sítio";

  return info;
}

function containsPropertyKeywords(text: string): boolean {
  const lowerText = text.toLowerCase();
  return PROPERTY_KEYWORDS.some(kw => lowerText.includes(kw));
}

function extractCity(text: string): string | null {
  const lowerText = text.toLowerCase();
  for (const [city, keywords] of Object.entries(CITY_KEYWORDS)) {
    if (keywords.some(kw => lowerText.includes(kw))) return city;
  }
  return null;
}

/**
 * Busca leads no Facebook (via Graph API)
 */
export async function searchFacebookLeads(
  accessToken: string,
  keywords: string[],
  cities: string[]
): Promise<SocialMediaLead[]> {
  try {
    const leads: SocialMediaLead[] = [];
    for (const keyword of keywords) {
      const query = `${keyword} ${cities.join(" OR ")}`;
      const response = await axios.get("https://graph.facebook.com/v18.0/search", {
        params: { q: query, type: "post", fields: "id,message,story,created_time,permalink_url,from", access_token: accessToken, limit: 50 },
        timeout: 10000,
      });
      if (response.data.data) {
        for (const post of response.data.data) {
          const content = post.message || post.story || "";
          if (containsPropertyKeywords(content)) {
            const city = extractCity(content) || cities[0];
            leads.push({
              name: post.from?.name || "User",
              platform: "facebook",
              profileUrl: `https://facebook.com/${post.from?.id}`,
              postUrl: post.permalink_url,
              content,
              city,
              extractedAt: new Date(),
              ...extractLeadInfo(content)
            });
          }
        }
      }
    }
    return leads;
  } catch (error) {
    console.error("[Facebook Leads] Erro:", error);
    return [];
  }
}

/**
 * Busca leads no Instagram (via Graph API)
 */
export async function searchInstagramLeads(
  accessToken: string,
  keywords: string[],
  cities: string[]
): Promise<SocialMediaLead[]> {
  // Simulando por enquanto até ter permissões reais
  return [
    {
      name: "Interessado Instagram",
      platform: "instagram",
      profileUrl: "https://instagram.com",
      content: "Buscando casa em Nova Santa Rita, urgente!",
      city: cities[0],
      extractedAt: new Date(),
      propertyType: "casa"
    }
  ];
}

/**
 * Busca leads no Google
 */
export async function searchGoogleLeads(
  keywords: string[],
  cities: string[]
): Promise<SocialMediaLead[]> {
  try {
    const leads: SocialMediaLead[] = [];
    for (const city of cities) {
      for (const kw of keywords) {
        const query = encodeURIComponent(`${kw} ${city}`);
        const response = await axios.get(`https://www.google.com/search?q=${query}`, {
          timeout: 10000,
          headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" }
        });
        const $ = cheerio.load(response.data);
        $("#search .g").each((_, el) => {
          const snippet = $(el).find(".VwiC3b").text();
          if (containsPropertyKeywords(snippet)) {
            leads.push({
              name: "Google Lead",
              platform: "google",
              profileUrl: $(el).find("a").attr("href") || "",
              content: snippet,
              city: city,
              extractedAt: new Date(),
              ...extractLeadInfo(snippet)
            });
          }
        });
      }
    }
    return leads;
  } catch (error) {
    console.error("[Google Leads] Erro:", error);
    return [];
  }
}

/**
 * Busca leads no OLX
 */
export async function searchOLXLeads(
  keywords: string[],
  cities: string[]
): Promise<SocialMediaLead[]> {
  try {
    const leads: SocialMediaLead[] = [];
    for (const city of cities) {
      const citySlug = city.toLowerCase().replace(/\s+/g, '-');
      const response = await axios.get(`https://www.olx.com.br/imoveis/estado-rs/grande-porto-alegre/${citySlug}`, {
        timeout: 10000,
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
      });
      const $ = cheerio.load(response.data);
      $('[data-testid="ad-card-list"] li').each((_, el) => {
        const title = $(el).find('h2').text();
        if (keywords.some(kw => title.toLowerCase().includes(kw.toLowerCase()))) {
          leads.push({
            name: "OLX Interest",
            platform: "olx",
            profileUrl: $(el).find('a').attr('href') || "",
            content: title,
            city: city,
            extractedAt: new Date()
          });
        }
      });
    }
    return leads;
  } catch (error) {
    console.error("[OLX Leads] Erro:", error);
    return [];
  }
}

export function simulateLeadSearch(keywords: string[], cities: string[]): SocialMediaLead[] {
  return [
    {
      name: "Simulado Lead",
      platform: "facebook",
      profileUrl: "http://example.com",
      content: "Procuro casa em Nova Santa Rita 3 dormitórios até 300k",
      city: "nova santa rita",
      budget: 300000,
      bedrooms: 3,
      propertyType: "casa",
      extractedAt: new Date()
    }
  ];
}
