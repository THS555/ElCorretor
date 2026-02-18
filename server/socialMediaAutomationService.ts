import { getDb } from "./db";
import { properties } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export interface SocialMediaPost {
    title: string;
    content: string;
    hashtags: string[];
    suggestedImages: string[];
    platform: "instagram" | "facebook" | "whatsapp";
    propertyId: number;
}

/**
 * Geração automática de conteúdo para redes sociais
 */
export async function generateDailyPosts(userId: number): Promise<SocialMediaPost[]> {
    const db = await getDb();
    if (!db) return [];

    // Buscar os 3 imóveis mais recentes
    const recentProperties = await db
        .select()
        .from(properties)
        .where(eq(properties.userId, userId))
        .orderBy(desc(properties.id))
        .limit(3);

    if (recentProperties.length === 0) return [];

    const posts: SocialMediaPost[] = [];

    for (const property of recentProperties) {
        const images = property.images ? JSON.parse(property.images) : [];

        // Conteúdo para Instagram (Visual/Emocional)
        posts.push({
            title: `✨ Oportunidade em ${property.city}!`,
            content: `Já imaginou morar nesta linda ${property.type}? 🏠\n\nEste imóvel conta com ${property.bedrooms} dormitórios e ${property.area}m² de puro conforto.\n\nLocalizado em ${property.neighborhood || property.city}, é a escolha perfeita para quem busca qualidade de vida. ✨`,
            hashtags: ["#imoveis", "#novasantarita", "#corretordeimoveis", "#casa", "#sonhorealizado"],
            suggestedImages: images.slice(0, 5),
            platform: "instagram",
            propertyId: property.id,
        });

        // Conteúdo para Facebook (Informativo/Familiar)
        posts.push({
            title: `🏡 Vende-se: ${property.title}`,
            content: `Excelente ${property.type} à venda em ${property.city}!\n\n💰 Valor: R$ ${(property.price || 0).toLocaleString('pt-BR')}\n🛌 ${property.bedrooms} Quartos\n📐 ${property.area}m²\n\nUm espaço ideal para sua família crescer com segurança e felicidade. Entre em contato para uma visita!`,
            hashtags: ["#venda", "#imobiliaria", "#rs", "#casaemcondominio"],
            suggestedImages: images.slice(0, 3),
            platform: "facebook",
            propertyId: property.id,
        });

        // Conteúdo para WhatsApp (Direto/Vendas)
        posts.push({
            title: `WhatsApp Status - ${property.title}`,
            content: `🔥 LANÇAMENTO EM ${property.city.toUpperCase()}!\n\n${property.type} impecável com ${property.bedrooms} dormitórios.\n\nPreço especial: R$ ${(property.price || 0).toLocaleString('pt-BR')}\n\nMe chama aqui para mais fotos e detalhes! 👇`,
            hashtags: [],
            suggestedImages: [images[0]],
            platform: "whatsapp",
            propertyId: property.id,
        });
    }

    return posts;
}
