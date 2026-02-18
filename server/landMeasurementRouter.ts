import { publicProcedure, router } from './_core/trpc';
import { z } from 'zod';
import { invokeLLM } from './_core/llm';

/**
 * Router para processamento de imagens de terrenos
 * - Analisa foto do terreno com IA
 * - Detecta bordas e dimensões
 * - Calcula área e perímetro
 */

interface MeasurementResult {
  width: number;
  height: number;
  area: number;
  perimeter: number;
  confidence: number;
  description: string;
}

export const landMeasurementRouter = router({
  /**
   * Processar imagem de terreno com IA
   * Retorna dimensões estimadas
   */
  processImage: publicProcedure
    .input(
      z.object({
        imageUrl: z.string().url().describe('URL da imagem do terreno'),
        referenceObject: z.string().optional().describe('Objeto de referência para escala'),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Usar LLM com visão para analisar a imagem
        const response = await invokeLLM({
          messages: [
            {
              role: 'system',
              content: 'Você é um especialista em análise de imagens de terrenos. Analise a imagem fornecida e estime as dimensões do terreno. Retorne um JSON com: width (largura em metros), height (altura em metros), area (área em m²), perimeter (perímetro em metros), confidence (confiança 0-1), description (descrição do terreno).',
            },
            {
              role: 'user',
              content: [
                {
                  type: 'image_url',
                  image_url: {
                    url: input.imageUrl,
                    detail: 'high',
                  },
                },
                {
                  type: 'text',
                  text: `Analise este terreno e retorne um JSON válido com width, height, area, perimeter, confidence (0-1) e description. ${input.referenceObject ? `Objeto de referência: ${input.referenceObject}` : 'Sem objeto de referência.'}`,
                },
              ] as any,
            },
          ] as any,
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: 'land_measurement',
              strict: true,
              schema: {
                type: 'object',
                properties: {
                  width: {
                    type: 'number',
                    description: 'Largura do terreno em metros',
                  },
                  height: {
                    type: 'number',
                    description: 'Altura do terreno em metros',
                  },
                  area: {
                    type: 'number',
                    description: 'Área total em m²',
                  },
                  perimeter: {
                    type: 'number',
                    description: 'Perímetro em metros',
                  },
                  confidence: {
                    type: 'number',
                    description: 'Confiança da medição (0-1)',
                  },
                  description: {
                    type: 'string',
                    description: 'Descrição do terreno',
                  },
                },
                required: ['width', 'height', 'area', 'perimeter', 'confidence', 'description'],
                additionalProperties: false,
              },
            },
          },
        });

        // Extrair resposta JSON
        const content = response.choices[0]?.message?.content;
        if (!content || typeof content !== 'string') {
          throw new Error('Sem resposta do LLM ou formato inválido');
        }

        const measurement = JSON.parse(content) as MeasurementResult;

        // Validar valores
        if (measurement.width <= 0 || measurement.height <= 0) {
          throw new Error('Dimensões inválidas detectadas');
        }

        // Recalcular área e perímetro para garantir consistência
        const calculatedArea = measurement.width * measurement.height;
        const calculatedPerimeter = 2 * (measurement.width + measurement.height);

        return {
          success: true,
          measurement: {
            width: parseFloat(measurement.width.toFixed(2)),
            height: parseFloat(measurement.height.toFixed(2)),
            area: parseFloat(calculatedArea.toFixed(2)),
            perimeter: parseFloat(calculatedPerimeter.toFixed(2)),
            confidence: Math.min(1, Math.max(0, measurement.confidence)),
            description: measurement.description,
            timestamp: new Date().toISOString(),
          },
        };
      } catch (error) {
        console.error('Erro ao processar imagem:', error);
        throw new Error(`Falha ao processar imagem: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
      }
    }),

  /**
   * Estimar área baseado em referência visual
   */
  estimateFromReference: publicProcedure
    .input(
      z.object({
        referenceWidth: z.number().positive().describe('Largura do objeto de referência em metros'),
        referencePixels: z.number().positive().describe('Largura do objeto em pixels'),
        terrainPixelsWidth: z.number().positive().describe('Largura do terreno em pixels'),
        terrainPixelsHeight: z.number().positive().describe('Altura do terreno em pixels'),
      })
    )
    .query(({ input }) => {
      try {
        // Calcular escala (metros por pixel)
        const metersPerPixel = input.referenceWidth / input.referencePixels;

        // Calcular dimensões do terreno
        const width = input.terrainPixelsWidth * metersPerPixel;
        const height = input.terrainPixelsHeight * metersPerPixel;
        const area = width * height;
        const perimeter = 2 * (width + height);

        return {
          success: true,
          measurement: {
            width: parseFloat(width.toFixed(2)),
            height: parseFloat(height.toFixed(2)),
            area: parseFloat(area.toFixed(2)),
            perimeter: parseFloat(perimeter.toFixed(2)),
            confidence: 0.7,
            description: 'Estimativa baseada em objeto de referência',
            timestamp: new Date().toISOString(),
          },
        };
      } catch (error) {
        console.error('Erro ao estimar área:', error);
        throw new Error('Falha ao estimar área do terreno');
      }
    }),
});
