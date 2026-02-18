import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { interactions } from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

const interactionSchema = z.object({
    leadId: z.number(),
    type: z.enum([
        "chamada",
        "mensagem",
        "email",
        "visita",
        "reuniao",
        "proposta",
        "negociacao",
        "acompanhamento",
        "outro",
    ]),
    channel: z.string().optional().nullable(),
    description: z.string().min(1, "Descrição é obrigatória"),
    outcome: z.string().optional().nullable(),
    nextSteps: z.string().optional().nullable(),
    duration: z.number().optional().nullable(),
});

export const interactionsRouter = router({
    list: protectedProcedure
        .input(z.object({ leadId: z.number() }))
        .query(async ({ ctx, input }) => {
            const db = await getDb();
            if (!db) return [];

            return await db
                .select()
                .from(interactions)
                .where(
                    and(
                        eq(interactions.leadId, input.leadId),
                        eq(interactions.userId, ctx.user.id)
                    )
                )
                .orderBy(desc(interactions.createdAt));
        }),

    create: protectedProcedure
        .input(interactionSchema)
        .mutation(async ({ ctx, input }) => {
            const db = await getDb();
            if (!db) throw new Error("Database not available");

            const [result] = await db.insert(interactions).values({
                userId: ctx.user.id,
                leadId: input.leadId,
                type: input.type,
                channel: input.channel,
                description: input.description,
                outcome: input.outcome,
                nextSteps: input.nextSteps,
                duration: input.duration,
            } as any);

            return { id: result.insertId, success: true };
        }),

    delete: protectedProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ ctx, input }) => {
            const db = await getDb();
            if (!db) throw new Error("Database not available");

            await db
                .delete(interactions)
                .where(
                    and(
                        eq(interactions.id, input.id),
                        eq(interactions.userId, ctx.user.id)
                    )
                );
            return { success: true };
        }),
});
