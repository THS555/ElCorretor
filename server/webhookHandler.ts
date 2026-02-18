/**
 * Módulo de Webhook Handler
 * Recebe notificações em tempo real do Pipedrive, RD Station, WhatsApp
 * e dispara notificações para o usuário
 */

import { notifyOwner } from './_core/notification';

export interface WebhookPayload {
  source: 'pipedrive' | 'rdstation' | 'whatsapp';
  event: string;
  data: any;
  timestamp: number;
}

export interface WebhookEvent {
  id: string;
  source: string;
  event: string;
  payload: any;
  processed: boolean;
  createdAt: Date;
}

/**
 * Processa webhook do Pipedrive
 * Eventos: deal.added, deal.updated, person.added
 */
export async function handlePipedriveWebhook(payload: any) {
  try {
    const { event, data } = payload;

    switch (event) {
      case 'added.deal':
        return await handleNewDealPipedrive(data);
      case 'updated.deal':
        return await handleUpdatedDealPipedrive(data);
      case 'added.person':
        return await handleNewPersonPipedrive(data);
      default:
        console.log(`Evento Pipedrive desconhecido: ${event}`);
    }
  } catch (error) {
    console.error('Erro ao processar webhook Pipedrive:', error);
    throw error;
  }
}

/**
 * Processa webhook do RD Station
 * Eventos: contact.created, contact.updated, lead.created
 */
export async function handleRDStationWebhook(payload: any) {
  try {
    const { event, data } = payload;

    switch (event) {
      case 'contact.created':
        return await handleNewContactRDStation(data);
      case 'contact.updated':
        return await handleUpdatedContactRDStation(data);
      case 'lead.created':
        return await handleNewLeadRDStation(data);
      default:
        console.log(`Evento RD Station desconhecido: ${event}`);
    }
  } catch (error) {
    console.error('Erro ao processar webhook RD Station:', error);
    throw error;
  }
}

/**
 * Processa webhook do WhatsApp Business
 * Eventos: message.received, message.sent
 */
export async function handleWhatsAppWebhook(payload: any) {
  try {
    const { event, data } = payload;

    switch (event) {
      case 'message.received':
        return await handleMessageReceivedWhatsApp(data);
      case 'message.sent':
        return await handleMessageSentWhatsApp(data);
      default:
        console.log(`Evento WhatsApp desconhecido: ${event}`);
    }
  } catch (error) {
    console.error('Erro ao processar webhook WhatsApp:', error);
    throw error;
  }
}

/**
 * Novo deal no Pipedrive
 */
async function handleNewDealPipedrive(data: any) {
  try {
    const deal = {
      title: data.title,
      value: data.value,
      currency: data.currency,
      stage: data.stage,
      owner: data.owner_name,
      email: data.email,
      phone: data.phone,
    };

    // Notificar proprietário
    await notifyOwner({
      title: 'Novo Deal no Pipedrive',
      content: `${deal.title} - ${deal.value} ${deal.currency}`,
    });

    console.log('Novo deal Pipedrive processado:', deal);
    return deal;
  } catch (error) {
    console.error('Erro ao processar novo deal Pipedrive:', error);
    throw error;
  }
}

/**
 * Deal atualizado no Pipedrive
 */
async function handleUpdatedDealPipedrive(data: any) {
  try {
    const deal = {
      id: data.id,
      title: data.title,
      stage: data.stage,
      value: data.value,
    };

    console.log('Deal Pipedrive atualizado:', deal);
    return deal;
  } catch (error) {
    console.error('Erro ao processar atualização de deal Pipedrive:', error);
    throw error;
  }
}

/**
 * Novo contato no Pipedrive
 */
async function handleNewPersonPipedrive(data: any) {
  try {
    const person = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company_id,
    };

    // Notificar proprietário
    await notifyOwner({
      title: 'Novo Contato no Pipedrive',
      content: `${person.name} - ${person.email || person.phone}`,
    });

    console.log('Novo contato Pipedrive processado:', person);
    return person;
  } catch (error) {
    console.error('Erro ao processar novo contato Pipedrive:', error);
    throw error;
  }
}

/**
 * Novo contato no RD Station
 */
async function handleNewContactRDStation(data: any) {
  try {
    const contact = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
    };

    // Notificar proprietário
    await notifyOwner({
      title: 'Novo Contato no RD Station',
      content: `${contact.name} - ${contact.email || contact.phone}`,
    });

    console.log('Novo contato RD Station processado:', contact);
    return contact;
  } catch (error) {
    console.error('Erro ao processar novo contato RD Station:', error);
    throw error;
  }
}

/**
 * Contato atualizado no RD Station
 */
async function handleUpdatedContactRDStation(data: any) {
  try {
    const contact = {
      id: data.id,
      name: data.name,
      email: data.email,
      status: data.status,
    };

    console.log('Contato RD Station atualizado:', contact);
    return contact;
  } catch (error) {
    console.error('Erro ao processar atualização de contato RD Station:', error);
    throw error;
  }
}

/**
 * Novo lead no RD Station
 */
async function handleNewLeadRDStation(data: any) {
  try {
    const lead = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      source: data.source,
      score: data.score,
    };

    // Notificar proprietário
    await notifyOwner({
      title: 'Novo Lead no RD Station',
      content: `${lead.name} - Score: ${lead.score} - Fonte: ${lead.source}`,
    });

    console.log('Novo lead RD Station processado:', lead);
    return lead;
  } catch (error) {
    console.error('Erro ao processar novo lead RD Station:', error);
    throw error;
  }
}

/**
 * Mensagem recebida no WhatsApp
 */
async function handleMessageReceivedWhatsApp(data: any) {
  try {
    const message = {
      from: data.from,
      to: data.to,
      text: data.text,
      timestamp: data.timestamp,
      mediaType: data.media_type,
    };

    // Notificar proprietário
    await notifyOwner({
      title: 'Nova Mensagem WhatsApp',
      content: `De: ${message.from} - ${message.text?.substring(0, 50)}...`,
    });

    console.log('Mensagem WhatsApp recebida:', message);
    return message;
  } catch (error) {
    console.error('Erro ao processar mensagem WhatsApp:', error);
    throw error;
  }
}

/**
 * Mensagem enviada no WhatsApp
 */
async function handleMessageSentWhatsApp(data: any) {
  try {
    const message = {
      id: data.id,
      to: data.to,
      status: data.status,
      timestamp: data.timestamp,
    };

    console.log('Mensagem WhatsApp enviada:', message);
    return message;
  } catch (error) {
    console.error('Erro ao processar envio de mensagem WhatsApp:', error);
    throw error;
  }
}

/**
 * Valida assinatura do webhook (para segurança)
 */
export function validateWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const crypto = require('crypto');
  const hash = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  return hash === signature;
}

/**
 * Registra evento de webhook no banco de dados
 */
export async function logWebhookEvent(event: WebhookEvent) {
  try {
    // Aqui você salvaria o evento no banco de dados
    // await db.webhookEvents.create(event);
    console.log('Evento webhook registrado:', event);
  } catch (error) {
    console.error('Erro ao registrar evento webhook:', error);
  }
}
