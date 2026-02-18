/**
 * Router tRPC para alternativas de busca de leads
 * Integra todos os 5 scrapers/integrações
 */

import { protectedProcedure } from './_core/trpc';
import { router } from './_core/trpc';
import { z } from 'zod';
import { scrapeFacebookGroups } from './facebookGroupScraper';
import { scrapeRealEstatePortals } from './realEstateScraper';
import { fetchWhatsAppLeads } from './whatsappLeadScraper';
import { scrapeGoogleMaps } from './googleMapsScraper';
import { monitorGoogleKeywords, calculateLeadPotential } from './googleKeywordMonitor';

export const alternativeLeadsRouter = router({
  /**
   * Buscar leads em grupos Facebook públicos
   */
  searchFacebookGroups: protectedProcedure
    .input(
      z.object({
        keywords: z.array(z.string()),
        cities: z.array(z.string()),
      })
    )
    .query(async ({ input }: { input: { keywords: string[]; cities: string[] } }) => {
      try {
        const leads = await scrapeFacebookGroups(input.keywords, input.cities);
        return {
          success: true,
          source: 'facebook_groups',
          count: leads.length,
          leads,
        };
      } catch (error) {
        return {
          success: false,
          source: 'facebook_groups',
          error: error instanceof Error ? error.message : 'Erro desconhecido',
          leads: [],
        };
      }
    }),

  /**
   * Buscar leads em portais imobiliários
   */
  searchRealEstatePortals: protectedProcedure
    .input(
      z.object({
        keywords: z.array(z.string()),
        cities: z.array(z.string()),
      })
    )
    .query(async ({ input }: { input: { keywords: string[]; cities: string[] } }) => {
      try {
        const leads = await scrapeRealEstatePortals(input.keywords, input.cities);
        return {
          success: true,
          source: 'real_estate_portals',
          count: leads.length,
          leads,
        };
      } catch (error) {
        return {
          success: false,
          source: 'real_estate_portals',
          error: error instanceof Error ? error.message : 'Erro desconhecido',
          leads: [],
        };
      }
    }),

  /**
   * Buscar leads no WhatsApp Business
   */
  fetchWhatsAppLeads: protectedProcedure
    .input(
      z.object({
        accessToken: z.string().optional(),
        phoneNumberId: z.string().optional(),
      })
    )
    .query(async ({ input }: { input: { accessToken?: string; phoneNumberId?: string } }) => {
      try {
        const leads = await fetchWhatsAppLeads(input.accessToken, input.phoneNumberId);
        return {
          success: true,
          source: 'whatsapp',
          count: leads.length,
          leads,
        };
      } catch (error) {
        return {
          success: false,
          source: 'whatsapp',
          error: error instanceof Error ? error.message : 'Erro desconhecido',
          leads: [],
        };
      }
    }),

  /**
   * Buscar imobiliárias no Google Maps
   */
  searchGoogleMaps: protectedProcedure
    .input(
      z.object({
        keywords: z.array(z.string()),
        cities: z.array(z.string()),
      })
    )
    .query(async ({ input }: { input: { keywords: string[]; cities: string[] } }) => {
      try {
        const leads = await scrapeGoogleMaps(input.keywords, input.cities);
        return {
          success: true,
          source: 'google_maps',
          count: leads.length,
          leads,
        };
      } catch (error) {
        return {
          success: false,
          source: 'google_maps',
          error: error instanceof Error ? error.message : 'Erro desconhecido',
          leads: [],
        };
      }
    }),

  /**
   * Monitorar palavras-chave do Google
   */
  monitorGoogleKeywords: protectedProcedure
    .input(
      z.object({
        keywords: z.array(z.string()),
        cities: z.array(z.string()),
      })
    )
    .query(async ({ input }: { input: { keywords: string[]; cities: string[] } }) => {
      try {
        const keywords = await monitorGoogleKeywords(input.keywords, input.cities);

        // Calcular potencial de cada palavra-chave
        const keywordsWithScore = keywords.map((kw) => ({
          ...kw,
          leadPotential: calculateLeadPotential(kw),
        }));

        // Ordenar por potencial
        keywordsWithScore.sort((a, b) => b.leadPotential - a.leadPotential);

        return {
          success: true,
          source: 'google_keywords',
          count: keywordsWithScore.length,
          keywords: keywordsWithScore,
        };
      } catch (error) {
        return {
          success: false,
          source: 'google_keywords',
          error: error instanceof Error ? error.message : 'Erro desconhecido',
          keywords: [],
        };
      }
    }),

  /**
   * Buscar leads em TODAS as fontes simultaneamente
   */
  searchAllSources: protectedProcedure
    .input(
      z.object({
        keywords: z.array(z.string()),
        cities: z.array(z.string()),
        sources: z.array(z.enum(['facebook', 'portals', 'whatsapp', 'maps', 'keywords'])).optional(),
      })
    )
    .query(async ({ input }: { input: { keywords: string[]; cities: string[]; sources?: string[] } }) => {
      const results: Record<string, any> = {};
      const sourcesToSearch = input.sources || ['facebook', 'portals', 'whatsapp', 'maps', 'keywords'];

      // Executar buscas em paralelo
      const promises: Promise<any>[] = [];

      if (sourcesToSearch.includes('facebook')) {
        promises.push(
          scrapeFacebookGroups(input.keywords, input.cities)
            .then((leads) => {
              results.facebook = {
                success: true,
                count: leads.length,
                leads,
              };
            })
            .catch((error) => {
              results.facebook = {
                success: false,
                error: error.message,
                leads: [],
              };
            })
        );
      }

      if (sourcesToSearch.includes('portals')) {
        promises.push(
          scrapeRealEstatePortals(input.keywords, input.cities)
            .then((leads) => {
              results.portals = {
                success: true,
                count: leads.length,
                leads,
              };
            })
            .catch((error) => {
              results.portals = {
                success: false,
                error: error.message,
                leads: [],
              };
            })
        );
      }

      if (sourcesToSearch.includes('whatsapp')) {
        promises.push(
          fetchWhatsAppLeads()
            .then((leads) => {
              results.whatsapp = {
                success: true,
                count: leads.length,
                leads,
              };
            })
            .catch((error) => {
              results.whatsapp = {
                success: false,
                error: error.message,
                leads: [],
              };
            })
        );
      }

      if (sourcesToSearch.includes('maps')) {
        promises.push(
          scrapeGoogleMaps(input.keywords, input.cities)
            .then((leads) => {
              results.maps = {
                success: true,
                count: leads.length,
                leads,
              };
            })
            .catch((error) => {
              results.maps = {
                success: false,
                error: error.message,
                leads: [],
              };
            })
        );
      }

      if (sourcesToSearch.includes('keywords')) {
        promises.push(
          monitorGoogleKeywords(input.keywords, input.cities)
            .then((keywords) => {
              const keywordsWithScore = keywords.map((kw) => ({
                ...kw,
                leadPotential: calculateLeadPotential(kw),
              }));
              results.keywords = {
                success: true,
                count: keywordsWithScore.length,
                keywords: keywordsWithScore,
              };
            })
            .catch((error) => {
              results.keywords = {
                success: false,
                error: error.message,
                keywords: [],
              };
            })
        );
      }

      // Aguardar todas as buscas
      await Promise.all(promises);

      // Calcular total de leads encontrados
      const totalLeads = Object.values(results).reduce((sum: number, result: any) => {
        return sum + (result.count || result.keywords?.length || 0);
      }, 0);

      return {
        success: true,
        totalLeads,
        results,
      };
    }),
});
