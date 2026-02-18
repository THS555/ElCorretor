import { z } from 'zod';
import { protectedProcedure, router } from './_core/trpc';
import { importKenloProperties, ImportResult } from './kenloImporter';

export const kenloRouter = router({
  /**
   * Importar imóveis do arquivo XLS Kenlo
   * Verifica duplicatas e atualiza apenas se houve alterações
   */
  importXLS: protectedProcedure
    .input(
      z.object({
        fileBase64: z.string().describe('Arquivo XLS em base64'),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // Converter base64 para buffer
        const buffer = Buffer.from(input.fileBase64, 'base64');

        // Importar imóveis
        const result: ImportResult = await importKenloProperties(buffer, ctx.user.id);

        return {
          success: true,
          message: `✅ Importação concluída! ${result.created} novos imóveis, ${result.updated} atualizados, ${result.unchanged} sem alterações.`,
          result,
        };
      } catch (error) {
        return {
          success: false,
          message: `❌ Erro ao importar arquivo: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
          result: {
            total: 0,
            created: 0,
            updated: 0,
            unchanged: 0,
            errors: [{ row: 0, error: error instanceof Error ? error.message : 'Erro desconhecido' }],
          },
        };
      }
    }),
});
