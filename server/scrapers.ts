import axios from "axios";
import * as cheerio from "cheerio";

export interface ScrapedProperty {
  title: string;
  price: number;
  address: string;
  city: string;
  neighborhood?: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  description?: string;
  imageUrl?: string;
  sourceUrl: string;
}

export interface ScrapingCriteria {
  city: string;
  minPrice?: number;
  maxPrice?: number;
  minBedrooms?: number;
  minArea?: number;
  maxArea?: number;
  propertyType?: string;
}

/**
 * Scraper genérico para qualquer site de imobiliária
 * Usa CSS selector customizado e tenta extrair informações estruturadas
 */
export async function scrapeCustomSite(
  url: string,
  selector: string,
  criteria: ScrapingCriteria
): Promise<ScrapedProperty[]> {
  try {
    const response = await axios.get(url, {
      timeout: 30000,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7",
        "Referer": "https://www.google.com/",
      },
    });

    const $ = cheerio.load(response.data);
    const properties: ScrapedProperty[] = [];

    $(selector).each((_: number, element: any) => {
      try {
        const $el = $(element);

        // Estratégia de extração multi-nível e flexível
        const title = $el.find("h1, h2, h3, .title, .titulo, [data-title], a.card-title, .property-name").first().text().trim();
        const priceText = $el.find(".price, .valor, .preco, [data-price], .item-price, .amount").text().trim();
        const address = $el.find(".address, .endereco, .location, .localizacao, [data-address], .property-address").text().trim();

        // Tentar extrair atributos específicos com seletores mais variados
        const bedroomsText = $el.find(".bedrooms, .quartos, .dormitorios, [data-bedrooms], .item-rooms").text().trim();
        const areaText = $el.find(".area, .tamanho, .m2, [data-area], .item-area").text().trim();

        // Limpeza de preço (lidando com R$, pontos e vírgulas)
        const priceMatch = priceText.replace(/\./g, '').match(/\d+/);
        const price = priceMatch ? parseInt(priceMatch[0], 10) : 0;

        const bedroomsMatch = bedroomsText.match(/\d+/);
        const bedrooms = bedroomsMatch ? parseInt(bedroomsMatch[0], 10) : undefined;

        const areaMatch = areaText.match(/\d+/);
        const area = areaMatch ? parseInt(areaMatch[0], 10) : undefined;

        // Filtros básicos no servidor para reduzir transferência
        if (criteria.minPrice && price > 0 && price < criteria.minPrice) return;
        if (criteria.maxPrice && price > 0 && price > criteria.maxPrice) return;
        if (criteria.minBedrooms && bedrooms && bedrooms < criteria.minBedrooms) return;

        let sourceUrl = $el.find("a").attr("href") || "";
        if (sourceUrl && !sourceUrl.startsWith("http")) {
          sourceUrl = new URL(sourceUrl, url).href;
        }

        if (title && (price > 0 || address)) {
          properties.push({
            title,
            price,
            address: address || criteria.city,
            city: criteria.city,
            bedrooms,
            area,
            sourceUrl,
            imageUrl: $el.find("img").attr("src") || $el.find("img").attr("data-src") || $el.find("img").attr("data-original"),
          });
        }
      } catch (error) {
        console.error("[Custom Scraper] Erro ao extrair item:", error);
      }
    });

    return properties;
  } catch (error) {
    console.error(`[Custom Scraper] Erro ao acessar ${url}:`, error);
    return [];
  }
}

/**
 * Scraper para OLX Imóveis
 * Foca em listagens de Nova Santa Rita
 */
export async function scrapeOLXProperties(
  criteria: ScrapingCriteria
): Promise<ScrapedProperty[]> {
  try {
    // URL formatada para OLX (exemplo regional)
    const citySlug = criteria.city.toLowerCase().replace(/\s+/g, '-');
    const searchUrl = `https://www.olx.com.br/imoveis/estado-rs/grande-porto-alegre/${citySlug}`;

    const response = await axios.get(searchUrl, {
      timeout: 15000,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    const $ = cheerio.load(response.data);
    const properties: ScrapedProperty[] = [];

    // O seletor da OLX muda frequentemente, tentamos os mais comuns
    $('[data-testid="ad-card-list"] li, .sc-1fcm673-0, .listing-item').each((_, el) => {
      const $el = $(el);
      const title = $el.find('h2').text().trim();
      const priceText = $el.find('.sc-1kn4z61-1, .price').text().trim();
      const url = $el.find('a').attr('href');

      const priceMatch = priceText.match(/[\d.,]+/);
      const price = priceMatch ? parseInt(priceMatch[0].replace(/\D/g, ""), 10) : 0;

      if (title && url) {
        properties.push({
          title,
          price,
          address: criteria.city,
          city: criteria.city,
          sourceUrl: url,
        });
      }
    });

    return properties;
  } catch (error) {
    console.error("[OLX Scraper] Erro:", error);
    return [];
  }
}

/**
 * Scraper para Gaucha Imobiliária
 * Corrigido com seletores mais prováveis para o template comum de imobiliárias
 */
export async function scrapeGauchaImobiliaria(
  criteria: ScrapingCriteria
): Promise<ScrapedProperty[]> {
  try {
    const baseUrl = "https://www.gauchaimobiliaria.com.br";
    const searchUrl = `${baseUrl}/imoveis/a-venda/rs/${criteria.city.toLowerCase().replace(/\s+/g, '-')}`;

    const response = await axios.get(searchUrl, {
      timeout: 15000,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    const $ = cheerio.load(response.data);
    const properties: ScrapedProperty[] = [];

    $(".card-imovel, .property-item, .listing-item").each((_: number, element: any) => {
      try {
        const $el = $(element);

        const title = $el.find(".card-title, .title, h3").text().trim();
        const priceText = $el.find(".card-price, .price, .valor").text().trim();
        const address = $el.find(".card-address, .location").text().trim();
        const specs = $el.find(".card-specs, .features").text().trim();

        const priceMatch = priceText.match(/[\d.,]+/);
        const price = priceMatch ? parseInt(priceMatch[0].replace(/\D/g, ""), 10) : 0;

        // Extrair specs (dormitórios, área)
        const rooms = specs.match(/(\d+)\s*(dorm|qto|quartos)/i);
        const area = specs.match(/(\d+)\s*(m²|metros)/i);

        if (title && price > 0) {
          properties.push({
            title,
            price,
            address: address || criteria.city,
            city: criteria.city,
            bedrooms: rooms ? parseInt(rooms[1], 10) : undefined,
            area: area ? parseInt(area[1], 10) : undefined,
            sourceUrl: new URL($el.find("a").attr("href") || "", baseUrl).href,
            imageUrl: $el.find("img").attr("src"),
          });
        }
      } catch (error) {
        console.error("[Gaucha Scraper] Erro na extração:", error);
      }
    });

    return properties;
  } catch (error) {
    console.warn("[Gaucha Scraper] Site pode estar offline ou mudou estrutura, tentando fallback...");
    return [];
  }
}

/**
 * Calcula score de matching entre lead e imóvel
 */
export function calculateMatchScore(
  lead: {
    budgetMin?: number;
    budgetMax?: number;
    bedrooms?: number;
    propertyType?: string;
    area?: number;
    city?: string;
    requiresFinancing?: boolean;
  },
  property: {
    price: number;
    bedrooms?: number;
    type?: string;
    area?: number;
    city?: string;
    acceptsFinancing?: boolean;
  }
): number {
  let score = 0;

  // Cidade (30 pontos) - Crítico
  if (lead.city && property.city) {
    if (lead.city.toLowerCase() === property.city.toLowerCase()) {
      score += 30;
    } else {
      return 0; // Se a cidade não bate, score zero (corretor local)
    }
  }

  // Preço (30 pontos)
  if (lead.budgetMin && lead.budgetMax) {
    if (property.price >= lead.budgetMin && property.price <= lead.budgetMax * 1.1) {
      score += 30;
    } else if (property.price <= lead.budgetMax * 1.2) {
      score += 15;
    }
  } else if (lead.budgetMax) {
    if (property.price <= lead.budgetMax) {
      score += 30;
    } else if (property.price <= lead.budgetMax * 1.15) {
      score += 15;
    }
  }

  // Financiamento (15 pontos)
  if (lead.requiresFinancing && property.acceptsFinancing) {
    score += 15;
  }

  // Quartos (10 pontos)
  if (lead.bedrooms && property.bedrooms) {
    if (property.bedrooms >= lead.bedrooms) {
      score += 10;
    }
  }

  // Área (10 pontos)
  if (lead.area && property.area) {
    if (property.area >= lead.area * 0.9) {
      score += 10;
    }
  }

  // Tipo (5 pontos)
  if (lead.propertyType && property.type && lead.propertyType.toLowerCase() === property.type.toLowerCase()) {
    score += 5;
  }

  return Math.round(score);
}

export function findMatchingProperties(
  lead: {
    budgetMin?: number;
    budgetMax?: number;
    bedrooms?: number;
    propertyType?: string;
    area?: number;
  },
  properties: Array<{
    price: number;
    bedrooms?: number;
    type?: string;
    area?: number;
  }>
): Array<{ property: any; score: number }> {
  return properties
    .map((property) => ({
      property,
      score: calculateMatchScore(lead, property),
    }))
    .filter((m) => m.score > 40)
    .sort((a, b) => b.score - a.score);
}
