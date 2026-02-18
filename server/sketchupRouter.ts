/**
 * tRPC Router para SketchUp e Exportação de Vídeos
 */

import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from './_core/trpc';
import * as sketchupService from './sketchupService';
import * as videoExportService from './videoExportService';

export const sketchupRouter = router({
  // Buscar modelos no 3D Warehouse
  searchWarehouse: publicProcedure
    .input(z.object({
      query: z.string(),
      page: z.number().optional().default(1),
      perPage: z.number().optional().default(20),
      sortBy: z.enum(['relevance', 'popularity', 'recent']).optional(),
      category: z.string().optional(),
    }))
    .query(async ({ input }) => {
      return sketchupService.searchWarehouse(input);
    }),

  // Obter detalhes de um modelo
  getModelDetails: publicProcedure
    .input(z.object({
      modelId: z.string(),
    }))
    .query(async ({ input }) => {
      return sketchupService.getModelDetails(input.modelId);
    }),

  // Obter categorias populares
  getCategories: publicProcedure
    .query(async () => {
      return sketchupService.getPopularCategories();
    }),

  // Obter modelos em destaque
  getFeaturedModels: publicProcedure
    .query(async () => {
      return sketchupService.getFeaturedModels();
    }),

  // Criar job de exportação de vídeo
  createExportJob: protectedProcedure
    .input(z.object({
      type: z.enum(['tour', 'presentation', 'cinema']),
      slides: z.array(z.object({
        imageUrl: z.string(),
        title: z.string(),
        description: z.string(),
        price: z.number().optional(),
        duration: z.number(),
      })),
      config: z.object({
        width: z.number().optional(),
        height: z.number().optional(),
        fps: z.number().optional(),
        quality: z.enum(['low', 'medium', 'high', 'ultra']).optional(),
        format: z.enum(['mp4', 'webm']).optional(),
      }).optional(),
      musicUrl: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const job = videoExportService.createExportJob(
        input.type,
        input.slides,
        input.config,
        input.musicUrl
      );

      // Iniciar processamento em background
      videoExportService.startExport(job.id).catch(console.error);

      return job;
    }),

  // Obter status de exportação
  getExportStatus: protectedProcedure
    .input(z.object({
      jobId: z.string(),
    }))
    .query(async ({ input }) => {
      return videoExportService.getExportStatus(input.jobId);
    }),

  // Listar jobs de exportação
  listExportJobs: protectedProcedure
    .query(async () => {
      return videoExportService.listExportJobs();
    }),

  // Cancelar exportação
  cancelExport: protectedProcedure
    .input(z.object({
      jobId: z.string(),
    }))
    .mutation(async ({ input }) => {
      return videoExportService.cancelExport(input.jobId);
    }),

  // Deletar job
  deleteExportJob: protectedProcedure
    .input(z.object({
      jobId: z.string(),
    }))
    .mutation(async ({ input }) => {
      return videoExportService.deleteExportJob(input.jobId);
    }),

  // Obter presets de qualidade
  getQualityPresets: publicProcedure
    .query(async () => {
      return videoExportService.getQualityPresets();
    }),
});
