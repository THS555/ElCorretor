import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { renderVideo, getRenderStatus, getTemplates, VideoGenerationOptions } from "./shotstackService";
import { getDb } from "./db";
import { properties } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const videoRouter = router({
    /**
     * Listar templates disponíveis
     */
    getTemplates: protectedProcedure.query(() => {
        return getTemplates();
    }),

    /**
     * Iniciar renderização de vídeo para um imóvel
     */
    generatePropertyVideo: protectedProcedure
        .input(z.object({
            propertyId: z.number(),
            templateId: z.enum(["luxo", "minimalista", "corporativo"]),
            aspectRatio: z.enum(["16:9", "9:16", "1:1"]),
            quality: z.enum(["720p", "1080p", "4k"]),
        }))
        .mutation(async ({ ctx, input }) => {
            const db = await getDb();
            if (!db) throw new Error("Database not available");

            const propertyItem = await db
                .select()
                .from(properties)
                .where(and(eq(properties.id, input.propertyId), eq(properties.userId, ctx.user.id)))
                .limit(1);

            if (!propertyItem[0]) throw new Error("Imóvel não encontrado");

            const property = propertyItem[0];
            const images = property.images ? JSON.parse(property.images) : [];

            const options: VideoGenerationOptions = {
                templateId: input.templateId,
                properties: [{
                    id: String(property.id),
                    title: property.title,
                    price: property.price || 0,
                    address: `${property.city}, ${property.neighborhood || ""}`,
                    images: images,
                }],
                title: property.title,
                subtitle: "Confira esta oportunidade!",
                duration: 30, // 30 segundos padrão
                showPrice: true,
                showAddress: true,
                showFeatures: true,
                musicVolume: 50,
                quality: input.quality,
                aspectRatio: input.aspectRatio,
                watermark: true,
            };

            const result = await renderVideo(options);
            return result;
        }),

    /**
     * Obter status da renderização
     */
    getStatus: protectedProcedure
        .input(z.object({ renderId: z.string() }))
        .query(async ({ input }) => {
            return await getRenderStatus(input.renderId);
        }),
});
