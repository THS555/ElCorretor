import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, searchHistory, InsertSearchHistory, salesPipeline, InsertSalesPipeline, SalesPipeline, interactions, InsertInteraction, Interaction, reminders, InsertReminder, Reminder, conversions, InsertConversion, Conversion, scrapedProperties, InsertScrapedProperty, ScrapedProperty } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Adiciona um novo registro de histórico de busca
 */
export async function addSearchHistory(data: InsertSearchHistory): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot add search history: database not available");
    return;
  }

  try {
    await db.insert(searchHistory).values(data);
  } catch (error) {
    console.error("[Database] Error adding search history:", error);
  }
}

/**
 * Busca histórico de buscas do usuário
 */
export async function getSearchHistory(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get search history: database not available");
    return [];
  }

  try {
    const result = await db
      .select()
      .from(searchHistory)
      .where(eq(searchHistory.userId, userId))
      .orderBy(desc(searchHistory.createdAt))
      .limit(limit);

    return result;
  } catch (error) {
    console.error("[Database] Error getting search history:", error);
    return [];
  }
}

/**
 * FUNÇÕES DE CRM - Pipeline de Vendas
 */

/**
 * Criar novo item no pipeline de vendas
 */
export async function createSalesPipelineItem(data: InsertSalesPipeline): Promise<any | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create sales pipeline item: database not available");
    return null;
  }

  try {
    const result = await db.insert(salesPipeline).values(data);
    return data as any;
  } catch (error) {
    console.error("[Database] Error creating sales pipeline item:", error);
    return null;
  }
}

/**
 * Obter pipeline de vendas de um usuário
 */
export async function getSalesPipeline(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get sales pipeline: database not available");
    return [];
  }

  try {
    const result = await db
      .select()
      .from(salesPipeline)
      .where(eq(salesPipeline.userId, userId))
      .orderBy(desc(salesPipeline.createdAt));

    return result;
  } catch (error) {
    console.error("[Database] Error getting sales pipeline:", error);
    return [];
  }
}

/**
 * Atualizar estágio do pipeline
 */
export async function updatePipelineStage(pipelineId: number, stage: string, notes?: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update pipeline stage: database not available");
    return false;
  }

  try {
    await db
      .update(salesPipeline)
      .set({
        stage: stage as any,
        stageChangedAt: new Date(),
        notes: notes || undefined,
      })
      .where(eq(salesPipeline.id, pipelineId));

    return true;
  } catch (error) {
    console.error("[Database] Error updating pipeline stage:", error);
    return false;
  }
}

/**
 * Adicionar interação com um lead
 */
export async function addInteraction(data: InsertInteraction): Promise<any | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot add interaction: database not available");
    return null;
  }

  try {
    await db.insert(interactions).values(data);
    return data as any;
  } catch (error) {
    console.error("[Database] Error adding interaction:", error);
    return null;
  }
}

/**
 * Obter interações de um lead
 */
export async function getInteractions(leadId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get interactions: database not available");
    return [];
  }

  try {
    const result = await db
      .select()
      .from(interactions)
      .where(eq(interactions.leadId, leadId))
      .orderBy(desc(interactions.createdAt));

    return result;
  } catch (error) {
    console.error("[Database] Error getting interactions:", error);
    return [];
  }
}

/**
 * Criar lembrete
 */
export async function createReminder(data: InsertReminder): Promise<any | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create reminder: database not available");
    return null;
  }

  try {
    await db.insert(reminders).values(data);
    return data as any;
  } catch (error) {
    console.error("[Database] Error creating reminder:", error);
    return null;
  }
}

/**
 * Obter lembretes pendentes de um usuário
 */
export async function getPendingReminders(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get reminders: database not available");
    return [];
  }

  try {
    const result = await db
      .select()
      .from(reminders)
      .where(and(eq(reminders.userId, userId), eq(reminders.status, "pendente")))
      .orderBy(reminders.dueDate);

    return result;
  } catch (error) {
    console.error("[Database] Error getting reminders:", error);
    return [];
  }
}

/**
 * Registrar conversão (venda concluída)
 */
export async function createConversion(data: InsertConversion): Promise<any | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create conversion: database not available");
    return null;
  }

  try {
    await db.insert(conversions).values(data);
    return data as any;
  } catch (error) {
    console.error("[Database] Error creating conversion:", error);
    return null;
  }
}

/**
 * Obter conversões de um usuário
 */
export async function getConversions(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get conversions: database not available");
    return [];
  }

  try {
    const result = await db
      .select()
      .from(conversions)
      .where(eq(conversions.userId, userId))
      .orderBy(desc(conversions.saleDate));

    return result;
  } catch (error) {
    console.error("[Database] Error getting conversions:", error);
    return [];
  }
}

// TODO: add feature queries here as your schema grows.


// ===== SCRAPED PROPERTIES CRUD =====

export async function listScrapedProperties(userId: number, filters?: {
  status?: string;
  sourceName?: string;
  city?: string;
  type?: string;
}): Promise<ScrapedProperty[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    let query = db.select().from(scrapedProperties).where(eq(scrapedProperties.userId, userId));
    
    if (filters?.status) {
      query = query.where(eq(scrapedProperties.status, filters.status));
    }
    if (filters?.sourceName) {
      query = query.where(eq(scrapedProperties.sourceName, filters.sourceName));
    }
    if (filters?.city) {
      query = query.where(eq(scrapedProperties.city, filters.city));
    }
    if (filters?.type) {
      query = query.where(eq(scrapedProperties.type, filters.type));
    }

    const result = await query.orderBy(desc(scrapedProperties.createdAt));
    return result;
  } catch (error) {
    console.error("[Database] Error listing scraped properties:", error);
    return [];
  }
}

export async function getScrapedPropertyById(id: number, userId: number): Promise<ScrapedProperty | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(scrapedProperties)
      .where(and(eq(scrapedProperties.id, id), eq(scrapedProperties.userId, userId)))
      .limit(1);

    return result[0] || null;
  } catch (error) {
    console.error("[Database] Error getting scraped property:", error);
    return null;
  }
}

export async function createScrapedProperty(data: InsertScrapedProperty): Promise<ScrapedProperty | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db.insert(scrapedProperties).values(data);
    const id = result[0]?.insertId;
    
    if (id) {
      return await getScrapedPropertyById(Number(id), data.userId);
    }
    return null;
  } catch (error) {
    console.error("[Database] Error creating scraped property:", error);
    return null;
  }
}

export async function updateScrapedProperty(id: number, userId: number, data: Partial<InsertScrapedProperty>): Promise<ScrapedProperty | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    await db
      .update(scrapedProperties)
      .set(data)
      .where(and(eq(scrapedProperties.id, id), eq(scrapedProperties.userId, userId)));

    return await getScrapedPropertyById(id, userId);
  } catch (error) {
    console.error("[Database] Error updating scraped property:", error);
    return null;
  }
}

export async function approveScrapedProperty(id: number, userId: number, approvedBy: number): Promise<ScrapedProperty | null> {
  return updateScrapedProperty(id, userId, {
    status: "aprovado",
    approvedAt: new Date(),
    approvedBy,
  });
}

export async function rejectScrapedProperty(id: number, userId: number, rejectionReason: string): Promise<ScrapedProperty | null> {
  return updateScrapedProperty(id, userId, {
    status: "rejeitado",
    rejectionReason,
  });
}

export async function deleteScrapedProperty(id: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .delete(scrapedProperties)
      .where(and(eq(scrapedProperties.id, id), eq(scrapedProperties.userId, userId)));

    return true;
  } catch (error) {
    console.error("[Database] Error deleting scraped property:", error);
    return false;
  }
}

export async function countScrapedPropertiesByStatus(userId: number): Promise<Record<string, number>> {
  const db = await getDb();
  if (!db) return {};

  try {
    const result = await db
      .select({
        status: scrapedProperties.status,
        count: db.fn.count(scrapedProperties.id),
      })
      .from(scrapedProperties)
      .where(eq(scrapedProperties.userId, userId))
      .groupBy(scrapedProperties.status);

    const counts: Record<string, number> = {};
    result.forEach((row: any) => {
      counts[row.status || "novo"] = Number(row.count) || 0;
    });
    return counts;
  } catch (error) {
    console.error("[Database] Error counting scraped properties:", error);
    return {};
  }
}
