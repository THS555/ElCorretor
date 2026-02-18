import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import {
  properties,
  users,
  leads,
  scrapingSources,
  propertyMatches,
  socialMediaSources,
  scrapedProperties,
  type InsertProperty,
  type InsertLead,
  type InsertScrapingSource,
  type InsertPropertyMatch,
  type InsertSocialMediaSource,
  type InsertScrapedProperty,
} from "../drizzle/schema";
import { eq, and, sql } from "drizzle-orm";
import {
  scrapeGauchaImobiliaria,
  scrapeCustomSite,
  scrapeOLXProperties,
  findMatchingProperties,
  calculateMatchScore,
  type ScrapingCriteria,
} from "./scrapers";
import { scrapeGauchaPhotos, scrapeGauchaPhotosByAddress } from "./gauchaPhotoScraper";
import {
  searchFacebookLeads,
  searchInstagramLeads,
  searchGoogleLeads,
  searchOLXLeads,
  simulateLeadSearch,
  type SocialMediaLead,
} from "./socialMediaLeads";

export const propertyRouter = router({
  /**
   * Listar imóveis do usuário
   */
  list: protectedProcedure
    .input(
      z.object({
        city: z.string().optional(),
        minPrice: z.number().optional(),
        maxPrice: z.number().optional(),
        type: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];

      const conditions = [eq(properties.userId, ctx.user.id)];

      if (input.city) {
        conditions.push(eq(properties.city, input.city));
      }

      if (input.type) {
        conditions.push(eq(properties.type, input.type));
      }

      const result = await db
        .select()
        .from(properties)
        .where(and(...conditions));

      return result.map((p) => ({
        ...p,
        images: p.images ? JSON.parse(p.images) : [],
      }));
    }),

  /**
   * Obter detalhes de um imóvel (Público)
   */
  getPublic: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      // Buscar o imóvel
      const result = await db
        .select()
        .from(properties)
        .where(eq(properties.id, input.id))
        .limit(1);

      if (!result[0]) return null;

      // Buscar informações do corretor (usuário dono do imóvel)
      const realtor = await db
        .select({
          name: users.name,
          email: users.email,
        })
        .from(users)
        .where(eq(users.id, result[0].userId))
        .limit(1);

      return {
        property: {
          ...result[0],
          images: result[0].images ? JSON.parse(result[0].images) : [],
        },
        realtor: realtor[0] || { name: "Corretor ElCorretor", email: "" },
      };
    }),

  /**
   * Obter detalhes de um imóvel
   */

  /**
   * Criar novo imóvel
   */
  create: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        type: z.string(),
        price: z.number(),
        address: z.string(),
        city: z.string(),
        neighborhood: z.string().optional(),
        bedrooms: z.number().optional(),
        bathrooms: z.number().optional(),
        area: z.number().optional(),
        landArea: z.number().optional(),
        description: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        acceptsFinancing: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const newProperty: InsertProperty = {
        userId: ctx.user.id,
        title: input.title,
        type: input.type,
        address: input.address,
        city: input.city,
        neighborhood: input.neighborhood,
        price: input.price,
        bedrooms: input.bedrooms,
        bathrooms: input.bathrooms,
        area: input.area,
        landArea: input.landArea,
        description: input.description,
        latitude: input.latitude,
        longitude: input.longitude,
        acceptsFinancing: input.acceptsFinancing || false,
      };

      const result = await db.insert(properties).values(newProperty);
      return { id: result[0].insertId };
    }),

  /**
   * Atualizar imóvel
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        type: z.string().optional(),
        price: z.number().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        neighborhood: z.string().optional(),
        bedrooms: z.number().optional(),
        bathrooms: z.number().optional(),
        area: z.number().optional(),
        landArea: z.number().optional(),
        description: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        acceptsFinancing: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { id, ...updateData } = input;

      await db
        .update(properties)
        .set(updateData)
        .where(and(eq(properties.id, id), eq(properties.userId, ctx.user.id)));

      return { success: true };
    }),

  /**
   * Deletar imóvel
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .delete(properties)
        .where(and(eq(properties.id, input.id), eq(properties.userId, ctx.user.id)));

      return { success: true };
    }),

  /**
   * Fazer scraping de imóveis
   */
  scrapeProperties: protectedProcedure
    .input(
      z.object({
        sourceId: z.number(),
        criteria: z.object({
          city: z.string(),
          minPrice: z.number().optional(),
          maxPrice: z.number().optional(),
          minBedrooms: z.number().optional(),
          minArea: z.number().optional(),
          maxArea: z.number().optional(),
          propertyType: z.string().optional(),
        }),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Obter fonte de scraping
      const source = await db
        .select()
        .from(scrapingSources)
        .where(
          and(
            eq(scrapingSources.id, input.sourceId),
            eq(scrapingSources.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (!source[0]) {
        throw new Error("Scraping source not found");
      }

      let scrapedPropertiesData = [];

      // Se for Gaucha Imobiliária
      if (source[0].name.toLowerCase().includes("gaucha")) {
        scrapedPropertiesData = await scrapeGauchaImobiliaria(input.criteria);
      } else if (source[0].name.toLowerCase().includes("olx")) {
        scrapedPropertiesData = await scrapeOLXProperties(input.criteria);
      } else {
        // Scraping customizado
        scrapedPropertiesData = await scrapeCustomSite(
          source[0].url,
          source[0].selector || ".property-card",
          input.criteria
        );
      }

      // Salvar imóveis encontrados na tabela scrapedProperties
      let savedCount = 0;
      for (const prop of scrapedPropertiesData) {
        // Verificar se já existe
        const existingScraped = await db
          .select()
          .from(scrapedProperties)
          .where(
            and(
              eq(scrapedProperties.sourceUrl, prop.sourceUrl),
              eq(scrapedProperties.userId, ctx.user.id)
            )
          )
          .limit(1);

        if (!existingScraped[0]) {
          const newScrapedProperty: InsertScrapedProperty = {
            userId: ctx.user.id,
            title: prop.title,
            type: input.criteria.propertyType || "casa",
            address: prop.address,
            city: prop.city,
            neighborhood: "",
            price: prop.price,
            bedrooms: prop.bedrooms,
            bathrooms: prop.bathrooms,
            area: prop.area,
            landArea: undefined,
            description: prop.description,
            images: prop.imageUrl ? JSON.stringify([prop.imageUrl]) : undefined,
            sourceName: source[0].name,
            sourceUrl: prop.sourceUrl,
            status: "novo",
            acceptsFinancing: false,
          };

          await db.insert(scrapedProperties).values(newScrapedProperty);
          savedCount++;
        }
      }

      // Atualizar timestamp de último scraping
      await db
        .update(scrapingSources)
        .set({ lastScraped: new Date() })
        .where(eq(scrapingSources.id, input.sourceId));

      return {
        found: scrapedPropertiesData.length,
        saved: savedCount,
      };
    }),

  /**
   * Listar imóveis scrapeados
   */
  listScraped: protectedProcedure
    .input(
      z.object({
        status: z.string().optional(),
        sourceName: z.string().optional(),
        city: z.string().optional(),
        type: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];

      const conditions = [eq(scrapedProperties.userId, ctx.user.id)];

      if (input.status) {
        conditions.push(eq(scrapedProperties.status, input.status));
      }

      if (input.sourceName) {
        conditions.push(eq(scrapedProperties.sourceName, input.sourceName));
      }

      if (input.city) {
        conditions.push(eq(scrapedProperties.city, input.city));
      }

      if (input.type) {
        conditions.push(eq(scrapedProperties.type, input.type));
      }

      const result = await db
        .select()
        .from(scrapedProperties)
        .where(and(...conditions));

      return result.map((p) => ({
        ...p,
        images: p.images ? JSON.parse(p.images) : [],
      }));
    }),

  /**
   * Salvar imóvel scrapeado como cadastrado
   */
  saveFromScraping: protectedProcedure
    .input(z.object({ scrapedPropertyId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Buscar imóvel scraping
      const scraped = await db
        .select()
        .from(scrapedProperties)
        .where(eq(scrapedProperties.id, input.scrapedPropertyId))
        .limit(1);

      if (!scraped[0]) throw new Error("Scraped property not found");

      // Criar novo imóvel cadastrado
      const newProperty: InsertProperty = {
        userId: ctx.user.id,
        title: scraped[0].title,
        type: scraped[0].type,
        address: scraped[0].address,
        city: scraped[0].city,
        neighborhood: scraped[0].neighborhood || undefined,
        price: scraped[0].price || undefined,
        bedrooms: scraped[0].bedrooms || undefined,
        bathrooms: scraped[0].bathrooms || undefined,
        area: scraped[0].area || undefined,
        landArea: scraped[0].landArea || undefined,
        description: scraped[0].description || undefined,
        images: scraped[0].images || undefined,
        source: "scraping",
        sourceUrl: scraped[0].sourceUrl || undefined,
        latitude: scraped[0].latitude || undefined,
        longitude: scraped[0].longitude || undefined,
        acceptsFinancing: scraped[0].acceptsFinancing,
      };

      const result = await db.insert(properties).values(newProperty);
      const propertyId = result[0].insertId;

      // Marcar como salvo
      await db
        .update(scrapedProperties)
        .set({ selected: 1, savedAsPropertyId: propertyId })
        .where(eq(scrapedProperties.id, input.scrapedPropertyId));

      return { propertyId };
    }),

  /**
   * Deletar imóvel scraping
   */
  deleteScraped: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .delete(scrapedProperties)
        .where(
          and(
            eq(scrapedProperties.id, input.id),
            eq(scrapedProperties.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  /**
   * Gerenciar fontes de scraping
   */
  scrapingSources: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];

      return await db
        .select()
        .from(scrapingSources)
        .where(eq(scrapingSources.userId, ctx.user.id));
    }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string(),
          url: z.string(),
          selector: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const newSource: InsertScrapingSource = {
          userId: ctx.user.id,
          name: input.name,
          url: input.url,
          selector: input.selector || ".property-card",
        };

        const result = await db.insert(scrapingSources).values(newSource);
        return { id: result[0].insertId };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .delete(scrapingSources)
          .where(
            and(
              eq(scrapingSources.id, input.id),
              eq(scrapingSources.userId, ctx.user.id)
            )
          );

        return { success: true };
      }),
  }),

  /**
   * Buscar leads em redes sociais e buscadores
   */
  socialMedia: router({
    search: protectedProcedure
      .input(
        z.object({
          platform: z.enum(["facebook", "instagram", "google", "olx", "all"]),
          keywords: z.array(z.string()),
          cities: z.array(z.string()),
          useRealApi: z.boolean().optional().default(false),
        })
      )
      .mutation(async ({ ctx, input }) => {
        let results: SocialMediaLead[] = [];

        if (!input.useRealApi) {
          results = simulateLeadSearch(input.keywords, input.cities);
          return { leads: results };
        }

        try {
          const promises: Promise<SocialMediaLead[]>[] = [];

          if (input.platform === "facebook" || input.platform === "all") {
            const token = process.env.FACEBOOK_ACCESS_TOKEN;
            if (token) {
              promises.push(searchFacebookLeads(token, input.keywords, input.cities));
            }
          }

          if (input.platform === "instagram" || input.platform === "all") {
            const token = process.env.FACEBOOK_ACCESS_TOKEN;
            if (token) {
              promises.push(searchInstagramLeads(token, input.keywords, input.cities));
            }
          }

          if (input.platform === "google" || input.platform === "all") {
            promises.push(searchGoogleLeads(input.keywords, input.cities));
          }

          if (input.platform === "olx" || input.platform === "all") {
            promises.push(searchOLXLeads(input.keywords, input.cities));
          }

          const resultsArray = await Promise.all(promises);
          results = resultsArray.flat();

          return { leads: results };
        } catch (error) {
          console.error("[SocialMedia Search] Error:", error);
          throw new Error("Erro ao buscar leads");
        }
      }),
  }),

  /**
   * Buscar imóveis compatíveis com leads
   */
  findMatches: protectedProcedure
    .input(
      z.object({
        leadId: z.number(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];

      const lead = await db
        .select()
        .from(leads)
        .where(and(eq(leads.id, input.leadId), eq(leads.userId, ctx.user.id)))
        .limit(1);

      if (!lead[0]) return [];

      const userProperties = await db
        .select()
        .from(properties)
        .where(eq(properties.userId, ctx.user.id));

      const matches = userProperties
        .map((prop) => ({
          property: prop,
          score: calculateMatchScore(
            {
              budgetMin: lead[0].budgetMin || undefined,
              budgetMax: lead[0].budgetMax || undefined,
              bedrooms: lead[0].bedrooms || undefined,
              propertyType: lead[0].propertyType || undefined,
              area: lead[0].minArea || undefined,
              city: lead[0].city || undefined,
              requiresFinancing: !!(lead[0].financingAmount || lead[0].approvedFinancing),
            },
            {
              price: prop.price || 0,
              bedrooms: prop.bedrooms || undefined,
              type: prop.type,
              area: prop.area || undefined,
              city: prop.city,
              acceptsFinancing: !!prop.acceptsFinancing,
            }
          ),
        }))
        .filter((m) => m.score > 30)
        .sort((a, b) => b.score - a.score);

      return matches;
    }),
});
