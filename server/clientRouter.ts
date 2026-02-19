import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { leads, Lead } from "../drizzle/schema";
import { eq, and, desc, sql } from "drizzle-orm";

/**
 * Router tRPC para CRUD de Clientes (Leads)
 * Inclui campos de valores e comissões para VGV
 * Percentuais de comissão individuais para terreno e casa
 */

const clientSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  source: z.string().optional().nullable(),
  city: z.string().default("Nova Santa Rita"),
  budget: z.number().optional().nullable(),
  propertyType: z.string().optional().nullable(),
  status: z.string().default("novo"),
  origin: z.string().optional().nullable(),
  financingAmount: z.number().optional().nullable(),
  approvedFinancing: z.number().optional().nullable(),
  fgts: z.number().optional().nullable(),
  subsidy: z.number().optional().nullable(),
  installments: z.number().default(420),
  modality: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  purchaseType: z.string().optional().nullable(),
  landValue: z.number().optional().nullable(),
  houseValue: z.number().optional().nullable(),
  landValueCaixa: z.number().optional().nullable(),
  houseValueCaixa: z.number().optional().nullable(),
  landCommissionPercent: z.string().default("2.5"),
  houseCommissionPercent: z.string().default("2.5"),
  landCommission: z.number().or(z.string()).optional().nullable(),
  houseCommission: z.number().or(z.string()).optional().nullable(),
});

export const clientRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    const clients = await db
      .select()
      .from(leads)
      .where(eq(leads.userId, ctx.user.id))
      .orderBy(desc(leads.createdAt));
    return clients;
  }),

  listWithoutCommission: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    const clients = await db
      .select()
      .from(leads)
      .where(
        and(
          eq(leads.userId, ctx.user.id),
          sql`(landCommission IS NULL OR landCommission = 0) AND (houseCommission IS NULL OR houseCommission = 0)`
        )
      )
      .orderBy(desc(leads.createdAt));
    return clients;
  }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return null;
      const [client] = await db
        .select()
        .from(leads)
        .where(and(eq(leads.id, input.id), eq(leads.userId, ctx.user.id)));
      return client || null;
    }),

  create: protectedProcedure
    .input(clientSchema)
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Calcular comissões com percentuais individuais
      // Usar arredondamento para centavos (2 casas decimais)
      const landPercent = parseFloat(input.landCommissionPercent || "2.5") / 100;
      const housePercent = parseFloat(input.houseCommissionPercent || "2.5") / 100;
      const landCommission = input.landValue ? Math.round(input.landValue * landPercent * 100) / 100 : null;
      const houseCommission = input.houseValue ? Math.round(input.houseValue * housePercent * 100) / 100 : null;

      const [result] = await db.insert(leads).values({
        userId: ctx.user.id,
        name: input.name,
        email: input.email,
        phone: input.phone,
        source: input.source,
        city: input.city,
        budget: input.budget,
        propertyType: input.propertyType,
        status: input.status,
        origin: input.origin,
        financingAmount: input.financingAmount,
        approvedFinancing: input.approvedFinancing,
        fgts: input.fgts,
        subsidy: input.subsidy,
        installments: input.installments,
        modality: input.modality,
        notes: input.notes,
        purchaseType: input.purchaseType,
        landValue: input.landValue,
        houseValue: input.houseValue,
        landValueCaixa: input.landValueCaixa,
        houseValueCaixa: input.houseValueCaixa,
        landCommissionPercent: input.landCommissionPercent,
        houseCommissionPercent: input.houseCommissionPercent,
        landCommission: landCommission,
        houseCommission: houseCommission,
      } as any);

      return { id: result.insertId, success: true };
    }),

  update: protectedProcedure
    .input(z.object({ id: z.number() }).merge(clientSchema.partial()))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { id, ...data } = input;

      let landCommission: number | null = typeof data.landCommission === 'string' ? parseFloat(data.landCommission) : (data.landCommission || null);
      let houseCommission: number | null = typeof data.houseCommission === 'string' ? parseFloat(data.houseCommission) : (data.houseCommission || null);

      // Recalcular comissões se valores ou percentuais mudaram
      // Usar arredondamento para centavos (2 casas decimais)
      if (data.landValue !== undefined || data.landCommissionPercent !== undefined) {
        const landPercent = parseFloat(data.landCommissionPercent || "2.5") / 100;
        if (data.landValue) {
          landCommission = Math.round(data.landValue * landPercent * 100) / 100;
        }
      }
      if (data.houseValue !== undefined || data.houseCommissionPercent !== undefined) {
        const housePercent = parseFloat(data.houseCommissionPercent || "2.5") / 100;
        if (data.houseValue) {
          houseCommission = Math.round(data.houseValue * housePercent * 100) / 100;
        }
      }

      const { landCommission: _, houseCommission: __, ...dataWithoutCommissions } = data;

      await db
        .update(leads)
        .set({ ...dataWithoutCommissions, landCommission: landCommission as any, houseCommission: houseCommission as any })
        .where(and(eq(leads.id, id), eq(leads.userId, ctx.user.id)));

      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .delete(leads)
        .where(and(eq(leads.id, input.id), eq(leads.userId, ctx.user.id)));
      return { success: true };
    }),

  getVGV: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return {
      clients: [],
      totals: { totalLandValue: 0, totalHouseValue: 0, totalLandCommission: 0, totalHouseCommission: 0, totalVGV: 0, totalCommission: 0 }
    };

    // Obter lista de clientes para exibição
    const clients = await db
      .select({
        id: leads.id,
        name: leads.name,
        purchaseType: leads.purchaseType,
        landValue: leads.landValue,
        houseValue: leads.houseValue,
        landValueCaixa: leads.landValueCaixa,
        houseValueCaixa: leads.houseValueCaixa,
        landCommissionPercent: leads.landCommissionPercent,
        houseCommissionPercent: leads.houseCommissionPercent,
        landCommission: leads.landCommission,
        houseCommission: leads.houseCommission,
      })
      .from(leads)
      .where(
        and(
          eq(leads.userId, ctx.user.id),
          sql`(${leads.landValue} IS NOT NULL AND ${leads.landValue} > 0) OR (${leads.houseValue} IS NOT NULL AND ${leads.houseValue} > 0)`
        )
      )
      .orderBy(desc(leads.createdAt));

    // Calcular totais usando agregados SQL para maior eficiência
    const [totalsResult] = await db
      .select({
        totalLandValue: sql<number>`SUM(IFNULL(${leads.landValue}, 0))`,
        totalHouseValue: sql<number>`SUM(IFNULL(${leads.houseValue}, 0))`,
        totalLandCommission: sql<number>`SUM(IFNULL(${leads.landCommission}, 0))`,
        totalHouseCommission: sql<number>`SUM(IFNULL(${leads.houseCommission}, 0))`,
      })
      .from(leads)
      .where(
        and(
          eq(leads.userId, ctx.user.id),
          sql`(${leads.landValue} IS NOT NULL AND ${leads.landValue} > 0) OR (${leads.houseValue} IS NOT NULL AND ${leads.houseValue} > 0)`
        )
      );

    const totals = {
      totalLandValue: Number(totalsResult.totalLandValue || 0),
      totalHouseValue: Number(totalsResult.totalHouseValue || 0),
      totalLandCommission: Number(totalsResult.totalLandCommission || 0),
      totalHouseCommission: Number(totalsResult.totalHouseCommission || 0),
    };

    return {
      clients,
      totals: {
        ...totals,
        totalVGV: totals.totalLandValue + totals.totalHouseValue,
        totalCommission: totals.totalLandCommission + totals.totalHouseCommission,
      },
    };
  }),

  getDetailedVGV: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return { monthly: [], quarterly: [], yearly: [] };

    // Query para dados mensais
    const monthly = await db
      .select({
        label: sql<string>`DATE_FORMAT(${leads.createdAt}, '%Y-%m')`,
        vgv: sql<number>`SUM(IFNULL(${leads.landValue}, 0) + IFNULL(${leads.houseValue}, 0))`,
        commission: sql<number>`SUM(IFNULL(${leads.landCommission}, 0) + IFNULL(${leads.houseCommission}, 0))`,
        landComm: sql<number>`SUM(IFNULL(${leads.landCommission}, 0))`,
        houseComm: sql<number>`SUM(IFNULL(${leads.houseCommission}, 0))`,
      })
      .from(leads)
      .where(
        and(
          eq(leads.userId, ctx.user.id),
          sql`(${leads.landValue} IS NOT NULL AND ${leads.landValue} > 0) OR (${leads.houseValue} IS NOT NULL AND ${leads.houseValue} > 0)`
        )
      )
      .groupBy(sql`DATE_FORMAT(${leads.createdAt}, '%Y-%m')`)
      .orderBy(sql`DATE_FORMAT(${leads.createdAt}, '%Y-%m')`);

    // Query para dados trimestrais
    const quarterly = await db
      .select({
        label: sql<string>`CONCAT(YEAR(${leads.createdAt}), '-Q', QUARTER(${leads.createdAt}))`,
        vgv: sql<number>`SUM(IFNULL(${leads.landValue}, 0) + IFNULL(${leads.houseValue}, 0))`,
        commission: sql<number>`SUM(IFNULL(${leads.landCommission}, 0) + IFNULL(${leads.houseCommission}, 0))`,
        landComm: sql<number>`SUM(IFNULL(${leads.landCommission}, 0))`,
        houseComm: sql<number>`SUM(IFNULL(${leads.houseCommission}, 0))`,
      })
      .from(leads)
      .where(
        and(
          eq(leads.userId, ctx.user.id),
          sql`(${leads.landValue} IS NOT NULL AND ${leads.landValue} > 0) OR (${leads.houseValue} IS NOT NULL AND ${leads.houseValue} > 0)`
        )
      )
      .groupBy(sql`YEAR(${leads.createdAt}), QUARTER(${leads.createdAt})`)
      .orderBy(sql`YEAR(${leads.createdAt}), QUARTER(${leads.createdAt})`);

    // Query para dados anuais
    const yearly = await db
      .select({
        label: sql<string>`CAST(YEAR(${leads.createdAt}) AS CHAR)`,
        vgv: sql<number>`SUM(IFNULL(${leads.landValue}, 0) + IFNULL(${leads.houseValue}, 0))`,
        commission: sql<number>`SUM(IFNULL(${leads.landCommission}, 0) + IFNULL(${leads.houseCommission}, 0))`,
        landComm: sql<number>`SUM(IFNULL(${leads.landCommission}, 0))`,
        houseComm: sql<number>`SUM(IFNULL(${leads.houseCommission}, 0))`,
      })
      .from(leads)
      .where(
        and(
          eq(leads.userId, ctx.user.id),
          sql`(${leads.landValue} IS NOT NULL AND ${leads.landValue} > 0) OR (${leads.houseValue} IS NOT NULL AND ${leads.houseValue} > 0)`
        )
      )
      .groupBy(sql`YEAR(${leads.createdAt})`)
      .orderBy(sql`YEAR(${leads.createdAt})`);

    return {
      monthly: monthly.map(i => ({ ...i, vgv: Number(i.vgv), commission: Number(i.commission), landComm: Number(i.landComm), houseComm: Number(i.houseComm) })),
      quarterly: quarterly.map(i => ({ ...i, vgv: Number(i.vgv), commission: Number(i.commission), landComm: Number(i.landComm), houseComm: Number(i.houseComm) })),
      yearly: yearly.map(i => ({ ...i, vgv: Number(i.vgv), commission: Number(i.commission), landComm: Number(i.landComm), houseComm: Number(i.houseComm) }))
    };
  }),

  getLeadPredictions: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    const allLeads = await db
      .select()
      .from(leads)
      .where(eq(leads.userId, ctx.user.id));

    // Import engine dynamically to avoid circular dependencies if any
    const { leadScoringEngine } = await import("./leadScoring");

    return leadScoringEngine.rankLeads(allLeads);
  }),
});
