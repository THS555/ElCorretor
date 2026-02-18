import { sendNotificationToTopic } from './firebaseService';
import { publishEvent } from './kafkaService';

/**
 * Serviço de Automações de Notificações
 * Envia notificações automáticas quando leads/imóveis são criados
 */

export interface AutomationConfig {
  newLeadsEnabled: boolean;
  newPropertiesEnabled: boolean;
  newSchedulesEnabled: boolean;
  notifyTopic: string;
}

// Configuração padrão
const defaultConfig: AutomationConfig = {
  newLeadsEnabled: true,
  newPropertiesEnabled: true,
  newSchedulesEnabled: true,
  notifyTopic: 'all-notifications',
};

// Armazenar configurações em memória (em produção, seria no banco de dados)
let automationConfig: AutomationConfig = defaultConfig;

/**
 * Obter configuração de automações
 */
export function getAutomationConfig(): AutomationConfig {
  return automationConfig;
}

/**
 * Atualizar configuração de automações
 */
export function updateAutomationConfig(config: Partial<AutomationConfig>): AutomationConfig {
  automationConfig = { ...automationConfig, ...config };
  return automationConfig;
}

/**
 * Notificar sobre novo lead
 */
export async function notifyNewLead(leadData: {
  name: string;
  source: string;
  budget?: number;
  propertyType?: string;
  city?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    if (!automationConfig.newLeadsEnabled) {
      console.log('[Automation] Notificações de novos leads desativadas');
      return { success: true };
    }

    const message = `🎯 Novo Lead: ${leadData.name} de ${leadData.source}${leadData.budget ? ` - Orçamento: R$ ${leadData.budget.toLocaleString('pt-BR')}` : ''
      }${leadData.propertyType ? ` - Tipo: ${leadData.propertyType}` : ''}${leadData.city ? ` - Cidade: ${leadData.city}` : ''
      }`;

    const result = await sendNotificationToTopic(automationConfig.notifyTopic, {
      title: '🎯 Novo Lead Encontrado!',
      body: message,
      link: '/clientes',
      data: {
        type: 'new-lead',
        source: leadData.source,
        leadName: leadData.name,
      },
    });

    // Evento Kafka
    await publishEvent('new-lead', leadData);

    if (result.success) {
      console.log('[Automation] Notificação de novo lead enviada:', leadData.name);
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error('[Automation] Erro ao notificar novo lead:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

/**
 * Notificar sobre novo imóvel
 */
export async function notifyNewProperty(propertyData: {
  title: string;
  price: number;
  type: string;
  area: number;
  bedrooms?: number;
  bathrooms?: number;
  location: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    if (!automationConfig.newPropertiesEnabled) {
      console.log('[Automation] Notificações de novos imóveis desativadas');
      return { success: true };
    }

    const message = `${propertyData.title} - R$ ${propertyData.price.toLocaleString('pt-BR')} - ${propertyData.area}m²${propertyData.bedrooms ? ` - ${propertyData.bedrooms} quartos` : ''
      }${propertyData.bathrooms ? ` - ${propertyData.bathrooms} banheiros` : ''}`;

    const result = await sendNotificationToTopic(automationConfig.notifyTopic, {
      title: '🏠 Novo Imóvel Disponível!',
      body: message,
      link: '/imoveis',
      data: {
        type: 'new-property',
        propertyType: propertyData.type,
        location: propertyData.location,
      },
    });

    // Evento Kafka
    await publishEvent('new-property', propertyData);

    if (result.success) {
      console.log('[Automation] Notificação de novo imóvel enviada:', propertyData.title);
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error('[Automation] Erro ao notificar novo imóvel:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

/**
 * Notificar sobre novo agendamento
 */
export async function notifyNewSchedule(scheduleData: {
  clientName: string;
  propertyTitle: string;
  visitDate: string;
  visitTime?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    if (!automationConfig.newSchedulesEnabled) {
      console.log('[Automation] Notificações de novos agendamentos desativadas');
      return { success: true };
    }

    const message = `Visita em ${scheduleData.propertyTitle} com ${scheduleData.clientName} em ${scheduleData.visitDate}${scheduleData.visitTime ? ` às ${scheduleData.visitTime}` : ''
      }`;

    const result = await sendNotificationToTopic(automationConfig.notifyTopic, {
      title: '📅 Novo Agendamento!',
      body: message,
      link: '/agendamentos',
      data: {
        type: 'new-schedule',
        clientName: scheduleData.clientName,
      },
    });

    // Evento Kafka
    await publishEvent('new-schedule', scheduleData);

    if (result.success) {
      console.log('[Automation] Notificação de novo agendamento enviada');
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error('[Automation] Erro ao notificar novo agendamento:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

/**
 * Notificar sobre lead com alta probabilidade de fechamento
 */
export async function notifyHighProbabilityLead(leadData: {
  name: string;
  probability: number;
  propertyMatch?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const message = `${leadData.name} tem ${(leadData.probability * 100).toFixed(0)}% de probabilidade de fechamento${leadData.propertyMatch ? ` - Imóvel ideal: ${leadData.propertyMatch}` : ''
      }`;

    const result = await sendNotificationToTopic(automationConfig.notifyTopic, {
      title: '🎯 Lead com Alta Probabilidade!',
      body: message,
      link: '/clientes',
      data: {
        type: 'high-probability-lead',
        probability: (leadData.probability * 100).toString(),
      },
    });

    if (result.success) {
      console.log('[Automation] Notificação de lead com alta probabilidade enviada');
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error('[Automation] Erro ao notificar lead com alta probabilidade:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

/**
 * Notificar sobre imóvel que corresponde a um lead
 */
export async function notifyPropertyMatchForLead(matchData: {
  leadName: string;
  propertyTitle: string;
  matchScore: number;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const message = `${matchData.propertyTitle} corresponde ${(matchData.matchScore * 100).toFixed(0)}% ao perfil de ${matchData.leadName}`;

    const result = await sendNotificationToTopic(automationConfig.notifyTopic, {
      title: '✨ Imóvel Ideal Encontrado!',
      body: message,
      link: '/imoveis',
      data: {
        type: 'property-match',
        matchScore: (matchData.matchScore * 100).toString(),
      },
    });

    if (result.success) {
      console.log('[Automation] Notificação de correspondência de imóvel enviada');
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error('[Automation] Erro ao notificar correspondência de imóvel:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}
