import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, tinyint, bigint, index } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Tabela de Imóveis - Integração com Kenlo e scraping
 */
export const properties = mysqlTable("properties", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  reference: varchar("reference", { length: 64 }).unique(),
  kenloReference: varchar("kenloReference", { length: 64 }).unique(), // Referência Kenlo para sincronização
  kenloLastUpdate: timestamp("kenloLastUpdate"), // Data da última atualização no Kenlo
  title: text("title").notNull(),
  type: varchar("type", { length: 32 }).notNull(), // casa, terreno, apartamento, etc
  status: varchar("status", { length: 32 }).default("ativo"), // ativo, inativo, vendido
  address: text("address").notNull(),
  city: varchar("city", { length: 64 }).notNull(),
  neighborhood: varchar("neighborhood", { length: 64 }),
  price: int("price"),
  bedrooms: int("bedrooms"),
  bathrooms: int("bathrooms"),
  area: int("area"), // Área construída em m²
  landArea: int("landArea"), // Área do terreno em m²
  description: text("description"),
  images: text("images"), // JSON array de URLs
  source: varchar("source", { length: 32 }), // kenlo, gaucha, scraping, etc
  sourceUrl: text("sourceUrl"),
  latitude: varchar("latitude", { length: 32 }),
  longitude: varchar("longitude", { length: 32 }),
  acceptsFinancing: int("acceptsFinancing").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("user_id_idx").on(table.userId),
  cityIdx: index("city_idx").on(table.city),
  typeIdx: index("type_idx").on(table.type),
  statusIdx: index("status_idx").on(table.status),
}));

export type Property = typeof properties.$inferSelect;
export type InsertProperty = typeof properties.$inferInsert;

/**
 * Tabela de Leads - Clientes em busca de imóvel
 */
export const leads = mysqlTable("leads", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 128 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  source: varchar("source", { length: 32 }), // facebook, instagram, website, manual
  sourceUrl: text("sourceUrl"), // URL do post/perfil original
  city: varchar("city", { length: 64 }).notNull(),
  budget: int("budget"), // Orçamento em reais
  budgetMin: int("budgetMin"),
  budgetMax: int("budgetMax"),
  propertyType: varchar("propertyType", { length: 32 }), // casa, terreno, apartamento
  bedrooms: int("bedrooms"),
  bathrooms: int("bathrooms"),
  area: int("area"),
  interests: text("interests"), // JSON array de interesses
  status: varchar("status", { length: 32 }).default("novo"),
  origin: varchar("origin", { length: 100 }),
  financingAmount: int("financingAmount"),
  approvedFinancing: int("approvedFinancing"),
  fgts: int("fgts"),
  subsidy: int("subsidy"),
  installments: int("installments"),
  modality: varchar("modality", { length: 100 }),
  notes: text("notes"),
  lastContact: timestamp("lastContact"),
  birthDate: timestamp("birthDate"), // Data de nascimento para simulação MCMV
  // Campos de compra e valores
  purchaseType: varchar("purchaseType", { length: 64 }), // imovel_pronto, terreno_construcao, terreno
  landValue: int("landValue"), // Valor do terreno
  houseValue: int("houseValue"), // Valor da casa
  landValueCaixa: int("landValueCaixa"), // Valor do terreno Caixa
  houseValueCaixa: int("houseValueCaixa"), // Valor da casa Caixa
  landCommissionPercent: varchar("landCommissionPercent", { length: 10 }).default("2.5"), // Percentual comissão terreno
  houseCommissionPercent: varchar("houseCommissionPercent", { length: 10 }).default("2.5"), // Percentual comissão casa
  landCommission: decimal("landCommission", { precision: 12, scale: 2 }), // Comissão do terreno (calculado)
  houseCommission: decimal("houseCommission", { precision: 12, scale: 2 }), // Comissão da casa (calculado)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("lead_user_id_idx").on(table.userId),
  cityIdx: index("lead_city_idx").on(table.city),
  statusIdx: index("lead_status_idx").on(table.status),
  propertyTypeIdx: index("lead_property_type_idx").on(table.propertyType),
}));

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

/**
 * Tabela de Anexos - Documentos de clientes e arquivos compartilháveis
 */
export const attachments = mysqlTable("attachments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  leadId: int("leadId"), // Associado a um cliente (opcional para arquivos globais)
  name: varchar("name", { length: 255 }).notNull(),
  url: text("url").notNull(), // URL S3 ou local
  type: varchar("type", { length: 100 }).notNull(), // pdf, image, simulation, etc
  category: mysqlEnum("category", ["pessoal", "financeiro", "contrato", "simulacao", "modelo"]).default("pessoal"),
  size: int("size"), // Tamanho em bytes
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Attachment = typeof attachments.$inferSelect;
export type InsertAttachment = typeof attachments.$inferInsert;

/**
 * Tabela de Sites de Imobiliárias para Scraping
 */
export const scrapingSources = mysqlTable("scraping_sources", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 128 }).notNull(),
  url: text("url").notNull(),
  selector: text("selector"), // CSS selector para encontrar imóveis
  enabled: int("enabled").default(1),
  lastScraped: timestamp("lastScraped"),
  nextScrape: timestamp("nextScrape"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ScrapingSource = typeof scrapingSources.$inferSelect;
export type InsertScrapingSource = typeof scrapingSources.$inferInsert;

/**
 * Tabela de Matching - Relação entre Leads e Imóveis
 */
export const propertyMatches = mysqlTable("property_matches", {
  id: int("id").autoincrement().primaryKey(),
  leadId: int("leadId").notNull(),
  propertyId: int("propertyId").notNull(),
  matchScore: int("matchScore"), // 0-100, quanto melhor o match
  reason: text("reason"), // Por que foi feito o match
  contacted: int("contacted").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PropertyMatch = typeof propertyMatches.$inferSelect;
export type InsertPropertyMatch = typeof propertyMatches.$inferInsert;

/**
 * Tabela de Redes Sociais - Configurações de busca
 */
export const socialMediaSources = mysqlTable("social_media_sources", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  platform: varchar("platform", { length: 32 }).notNull(), // facebook, instagram
  keywords: text("keywords"), // JSON array de palavras-chave
  cities: text("cities"), // JSON array de cidades
  enabled: int("enabled").default(1),
  lastScraped: timestamp("lastScraped"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SocialMediaSource = typeof socialMediaSources.$inferSelect;
export type InsertSocialMediaSource = typeof socialMediaSources.$inferInsert;

/**
 * Tabela de Imóveis Scraping - Imóveis encontrados por scraping (não cadastrados)
 */
export const scrapedProperties = mysqlTable("scraped_properties", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sourceId: int("sourceId"), // Referência à fonte de scraping
  title: text("title").notNull(),
  type: varchar("type", { length: 32 }).notNull(), // casa, terreno, apartamento, etc
  address: text("address").notNull(),
  city: varchar("city", { length: 64 }).notNull(),
  neighborhood: varchar("neighborhood", { length: 64 }),
  price: int("price"),
  bedrooms: int("bedrooms"),
  bathrooms: int("bathrooms"),
  area: int("area"), // Área construída em m²
  landArea: int("landArea"), // Área do terreno em m²
  description: text("description"),
  images: text("images"), // JSON array de URLs
  sourceUrl: text("sourceUrl"), // URL original do scraping
  latitude: varchar("latitude", { length: 32 }),
  longitude: varchar("longitude", { length: 32 }),
  acceptsFinancing: int("acceptsFinancing").default(0),
  selected: int("selected").default(0),
  savedAsPropertyId: int("savedAsPropertyId"),
  status: mysqlEnum("status", ["novo", "revisado", "aprovado", "rejeitado", "duplicado"]).default("novo"),
  approvedAt: timestamp("approvedAt"),
  approvedBy: int("approvedBy"),
  rejectionReason: text("rejectionReason"),
  notes: text("notes"),
  sourceName: varchar("sourceName", { length: 128 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("scraped_user_id_idx").on(table.userId),
  cityIdx: index("scraped_city_idx").on(table.city),
  statusIdx: index("scraped_status_idx").on(table.status),
  typeIdx: index("scraped_type_idx").on(table.type),
}));

export type ScrapedProperty = typeof scrapedProperties.$inferSelect;
export type InsertScrapedProperty = typeof scrapedProperties.$inferInsert;


/**
 * Tabela de Histórico de Buscas - Rastreia todas as buscas realizadas
 */
export const searchHistory = mysqlTable("searchHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  searchType: varchar("searchType", { length: 32 }).notNull(), // "properties", "leads", "scraping"
  platform: varchar("platform", { length: 32 }), // "facebook", "instagram", "all" para leads
  keywords: text("keywords"), // JSON array de palavras-chave
  cities: text("cities"), // JSON array de cidades
  filters: text("filters"), // JSON com todos os filtros aplicados
  resultsCount: int("resultsCount").default(0), // Quantidade de resultados encontrados
  status: varchar("status", { length: 32 }).default("completed"), // completed, failed, pending
  errorMessage: text("errorMessage"), // Mensagem de erro se falhar
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SearchHistory = typeof searchHistory.$inferSelect;
export type InsertSearchHistory = typeof searchHistory.$inferInsert;

/**
 * Tabela de Buscas Agendadas
 * Armazena configurações de buscas automáticas que rodam periodicamente
 */
export const scheduledSearches = mysqlTable("scheduledSearches", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 128 }).notNull(), // Nome da busca agendada
  sources: text("sources").notNull(), // JSON array de fontes: facebook, instagram, portals, whatsapp, maps, keywords, pipedrive, rdstation
  keywords: text("keywords").notNull(), // JSON array de palavras-chave
  cities: text("cities").notNull(), // JSON array de cidades
  frequency: varchar("frequency", { length: 32 }).notNull(), // daily, weekly, monthly
  isActive: tinyint("isActive").default(1).notNull(),
  notifyOnResults: tinyint("notifyOnResults").default(1),
  nextExecution: timestamp("nextExecution"), // Timestamp da próxima execução
  lastExecution: timestamp("lastExecution"), // Timestamp da última execução
  executionCount: int("executionCount").default(0), // Quantidade de vezes que foi executada
  leadsFound: int("leadsFound").default(0), // Total de leads encontrados
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ScheduledSearch = typeof scheduledSearches.$inferSelect;
export type InsertScheduledSearch = typeof scheduledSearches.$inferInsert;

/**
 * Tabela de Pipeline de Vendas - Estágios de conversão de leads
 * Estágios: Lead → Contato → Proposta → Negociação → Venda
 */
export const salesPipeline = mysqlTable("salesPipeline", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  leadId: int("leadId").notNull(),
  propertyId: int("propertyId"), // Imóvel associado (opcional)
  stage: mysqlEnum("stage", [
    "lead", // Novo lead encontrado
    "contato", // Primeiro contato realizado
    "proposta", // Proposta enviada
    "negociacao", // Em negociação
    "venda", // Venda concluída
  ]).default("lead").notNull(),
  score: int("score").default(0), // Score do lead (0-100)
  scoreGrade: varchar("scoreGrade", { length: 1 }), // A, B, C, D, E
  probability: int("probability").default(0), // Probabilidade de conversão (%)
  value: decimal("value", { precision: 12, scale: 2 }), // Valor estimado da venda
  commission: decimal("commission", { precision: 12, scale: 2 }), // Comissão estimada
  notes: text("notes"), // Notas do corretor
  nextAction: text("nextAction"), // Próxima ação recomendada
  nextActionDate: timestamp("nextActionDate"), // Data da próxima ação
  stageChangedAt: timestamp("stageChangedAt").defaultNow().notNull(), // Quando entrou neste estágio
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SalesPipeline = typeof salesPipeline.$inferSelect;
export type InsertSalesPipeline = typeof salesPipeline.$inferInsert;

/**
 * Tabela de Interações - Histórico de contatos com leads
 */
export const interactions = mysqlTable("interactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  leadId: int("leadId").notNull(),
  pipelineId: int("pipelineId"), // Referência ao pipeline
  type: mysqlEnum("type", [
    "chamada", // Ligação telefônica
    "mensagem", // SMS ou WhatsApp
    "email", // Email
    "visita", // Visita ao imóvel
    "reuniao", // Reunião presencial
    "proposta", // Envio de proposta
    "negociacao", // Negociação
    "acompanhamento", // Acompanhamento
    "outro", // Outro tipo
  ]).notNull(),
  channel: varchar("channel", { length: 32 }), // telefone, whatsapp, email, presencial
  description: text("description"), // Descrição da interação
  outcome: varchar("outcome", { length: 32 }), // positiva, negativa, neutra
  nextSteps: text("nextSteps"), // Próximos passos
  duration: int("duration"), // Duração em minutos (para chamadas)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Interaction = typeof interactions.$inferSelect;
export type InsertInteraction = typeof interactions.$inferInsert;

/**
 * Tabela de Lembretes - Follow-ups automáticos
 */
export const reminders = mysqlTable("reminders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  leadId: int("leadId").notNull(),
  pipelineId: int("pipelineId"), // Referência ao pipeline
  title: varchar("title", { length: 256 }).notNull(), // Título do lembrete
  description: text("description"), // Descrição
  dueDate: timestamp("dueDate").notNull(), // Data/hora do lembrete
  priority: mysqlEnum("priority", ["baixa", "media", "alta"]).default("media"),
  status: mysqlEnum("status", ["pendente", "concluido", "cancelado"]).default("pendente"),
  notificationType: varchar("notificationType", { length: 32 }), // email, push, sms
  completedAt: timestamp("completedAt"), // Quando foi marcado como concluído
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = typeof reminders.$inferInsert;

/**
 * Tabela de Conversão - Rastreia conversões de leads em vendas
 */
export const conversions = mysqlTable("conversions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  leadId: int("leadId").notNull(),
  propertyId: int("propertyId").notNull(),
  pipelineId: int("pipelineId"), // Referência ao pipeline
  saleDate: timestamp("saleDate").notNull(), // Data da venda
  saleValue: decimal("saleValue", { precision: 12, scale: 2 }).notNull(), // Valor da venda
  commission: decimal("commission", { precision: 12, scale: 2 }), // Comissão recebida
  daysToConversion: int("daysToConversion"), // Dias do lead até a venda
  source: varchar("source", { length: 32 }), // Fonte original do lead
  notes: text("notes"), // Notas sobre a venda
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Conversion = typeof conversions.$inferSelect;
export type InsertConversion = typeof conversions.$inferInsert;


