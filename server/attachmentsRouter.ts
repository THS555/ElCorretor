import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { attachments } from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

const attachmentSchema = z.object({
    leadId: z.number().optional().nullable(),
    name: z.string().min(1, "Nome é obrigatório"),
    url: z.string().url("URL inválida"),
    type: z.string().min(1),
    category: z.enum(["pessoal", "financeiro", "contrato", "simulacao", "modelo"]).default("pessoal"),
    size: z.number().optional().nullable(),
});

export const attachmentsRouter = router({
    list: protectedProcedure
        .input(z.object({ leadId: z.number() }))
        .query(async ({ ctx, input }) => {
            const db = await getDb();
            if (!db) return [];

            return await db
                .select()
                .from(attachments)
                .where(
                    and(
                        eq(attachments.leadId, input.leadId),
                        eq(attachments.userId, ctx.user.id)
                    )
                )
                .orderBy(desc(attachments.createdAt));
        }),

    create: protectedProcedure
        .input(attachmentSchema)
        .mutation(async ({ ctx, input }) => {
            const db = await getDb();
            if (!db) throw new Error("Database not available");

            const [result] = await db.insert(attachments).values({
                userId: ctx.user.id,
                leadId: input.leadId,
                name: input.name,
                url: input.url,
                type: input.type,
                category: input.category,
                size: input.size,
            } as any);

            return { id: result.insertId, success: true };
        }),

    delete: protectedProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ ctx, input }) => {
            const db = await getDb();
            if (!db) throw new Error("Database not available");

            await db
                .delete(attachments)
                .where(
                    and(
                        eq(attachments.id, input.id),
                        eq(attachments.userId, ctx.user.id)
                    )
                );
            return { success: true };
        }),
});
