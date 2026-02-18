import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { generateDailyPosts } from "./socialMediaAutomationService";

export const socialMediaAutomationRouter = router({
    /**
     * Gerar sugestões de postagens diárias
     */
    getDailySuggestions: protectedProcedure.query(async ({ ctx }) => {
        const posts = await generateDailyPosts(ctx.user.id);
        return {
            success: true,
            posts,
        };
    }),

    /**
     * Simular compartilhamento (log)
     */
    markAsShared: protectedProcedure
        .input(z.object({
            propertyId: z.number(),
            platform: z.enum(["instagram", "facebook", "whatsapp"])
        }))
        .mutation(async ({ input }) => {
            // Aqui poderíamos salvar no DB que o post foi compartilhado
            return { success: true };
        }),
});
