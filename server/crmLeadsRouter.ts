/**
 * Router tRPC para integração com CRMs e APIs reais
 * Pipedrive, RD Station, Facebook, Instagram, WhatsApp, Google
 */

import { protectedProcedure } from './_core/trpc';
import { router } from './_core/trpc';
import { z } from 'zod';
import { fetchPipedriveLeads } from './pipedriveIntegration';
import { fetchRDStationLeads } from './rdStationIntegration';

export const crmLeadsRouter = router({
  /**
   * Buscar leads do Pipedrive
   */
  fetchPipedriveLeads: protectedProcedure
    .input(
      z.object({
        apiToken: z.string(),
      })
    )
    .query(async ({ input }: { input: { apiToken: string } }) => {
      try {
        const leads = await fetchPipedriveLeads(input.apiToken);
        return {
          success: true,
          source: 'pipedrive',
          count: leads.length,
          leads,
        };
      } catch (error) {
        return {
          success: false,
          source: 'pipedrive',
          error: error instanceof Error ? error.message : 'Erro desconhecido',
          leads: [],
        };
      }
    }),

  /**
   * Buscar leads do RD Station
   */
  fetchRDStationLeads: protectedProcedure
    .input(
      z.object({
        apiToken: z.string(),
      })
    )
    .query(async ({ input }: { input: { apiToken: string } }) => {
      try {
        const leads = await fetchRDStationLeads(input.apiToken);
        return {
          success: true,
          source: 'rd_station',
          count: leads.length,
          leads,
        };
      } catch (error) {
        return {
          success: false,
          source: 'rd_station',
          error: error instanceof Error ? error.message : 'Erro desconhecido',
          leads: [],
        };
      }
    }),

  /**
   * Buscar leads de múltiplas fontes CRM simultaneamente
   */
  fetchAllCRMLeads: protectedProcedure
    .input(
      z.object({
        pipedriveToken: z.string().optional(),
        rdStationToken: z.string().optional(),
      })
    )
    .query(async ({ input }: { input: { pipedriveToken?: string; rdStationToken?: string } }) => {
      const results: Record<string, any> = {};
      const promises: Promise<any>[] = [];

      // Buscar Pipedrive
      if (input.pipedriveToken) {
        promises.push(
          fetchPipedriveLeads(input.pipedriveToken)
            .then((leads) => {
              results.pipedrive = {
                success: true,
                count: leads.length,
                leads,
              };
            })
            .catch((error) => {
              results.pipedrive = {
                success: false,
                error: error.message,
                leads: [],
              };
            })
        );
      }

      // Buscar RD Station
      if (input.rdStationToken) {
        promises.push(
          fetchRDStationLeads(input.rdStationToken)
            .then((leads) => {
              results.rdStation = {
                success: true,
                count: leads.length,
                leads,
              };
            })
            .catch((error) => {
              results.rdStation = {
                success: false,
                error: error.message,
                leads: [],
              };
            })
        );
      }

      // Aguardar todas as buscas
      await Promise.all(promises);

      // Calcular total de leads
      const totalLeads = Object.values(results).reduce((sum: number, result: any) => {
        return sum + (result.count || 0);
      }, 0);

      return {
        success: true,
        totalLeads,
        results,
      };
    }),

  /**
   * Validar token de API
   */
  validateApiToken: protectedProcedure
    .input(
      z.object({
        service: z.enum(['pipedrive', 'rd_station', 'facebook', 'instagram', 'whatsapp', 'google']),
        token: z.string(),
      })
    )
    .query(async ({ input }: { input: { service: string; token: string } }) => {
      try {
        let isValid = false;

        switch (input.service) {
          case 'pipedrive':
            isValid = await validatePipedriveToken(input.token);
            break;
          case 'rd_station':
            isValid = await validateRDStationToken(input.token);
            break;
          case 'facebook':
            isValid = await validateFacebookToken(input.token);
            break;
          case 'instagram':
            isValid = await validateInstagramToken(input.token);
            break;
          case 'whatsapp':
            isValid = await validateWhatsAppToken(input.token);
            break;
          case 'google':
            isValid = await validateGoogleToken(input.token);
            break;
        }

        return {
          success: isValid,
          service: input.service,
          message: isValid ? 'Token válido' : 'Token inválido',
        };
      } catch (error) {
        return {
          success: false,
          service: input.service,
          error: error instanceof Error ? error.message : 'Erro ao validar token',
        };
      }
    }),
});

/**
 * Validar token do Pipedrive
 */
async function validatePipedriveToken(token: string): Promise<boolean> {
  try {
    const response = await fetch(`https://api.pipedrive.com/v1/users/me?api_token=${token}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Validar token do RD Station
 */
async function validateRDStationToken(token: string): Promise<boolean> {
  try {
    const response = await fetch('https://api.rd.services/platform/contacts?limit=1', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Validar token do Facebook
 */
async function validateFacebookToken(token: string): Promise<boolean> {
  try {
    const response = await fetch(`https://graph.facebook.com/me?access_token=${token}`, {
      method: 'GET',
    });

    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Validar token do Instagram
 */
async function validateInstagramToken(token: string): Promise<boolean> {
  try {
    const response = await fetch(`https://graph.instagram.com/me?access_token=${token}`, {
      method: 'GET',
    });

    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Validar token do WhatsApp Business
 */
async function validateWhatsAppToken(token: string): Promise<boolean> {
  try {
    const response = await fetch(`https://graph.facebook.com/me?access_token=${token}`, {
      method: 'GET',
    });

    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Validar token do Google
 */
async function validateGoogleToken(token: string): Promise<boolean> {
  try {
    const response = await fetch(`https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${token}`, {
      method: 'GET',
    });

    return response.ok;
  } catch {
    return false;
  }
}
