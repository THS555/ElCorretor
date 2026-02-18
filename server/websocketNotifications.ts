/**
 * Notificações em Tempo Real via WebSocket
 * Envia notificações instantâneas quando novos leads são encontrados
 */

import { notifyOwner } from './_core/notification';

// Tipos para WebSocket (socket.io)
type Server = any;
type Socket = any;

interface LeadNotification {
  id: string;
  type: 'new_lead' | 'lead_converted' | 'search_completed' | 'error';
  title: string;
  message: string;
  lead?: {
    name: string;
    phone?: string;
    email?: string;
    source: string;
    foundAt: Date;
  };
  timestamp: Date;
  read: boolean;
}

interface UserConnection {
  userId: number;
  socketId: string;
  connectedAt: Date;
}

export class WebSocketNotificationManager {
  private io: Server | null = null;
  private userConnections: Map<number, UserConnection[]> = new Map();
  private notifications: Map<number, LeadNotification[]> = new Map();
  private maxNotificationsPerUser = 100;

  /**
   * Inicializar WebSocket
   */
  initialize(io: Server) {
    this.io = io;
    console.log('[WebSocket] Gerenciador de notificações inicializado');

    io.on('connection', (socket: Socket) => {
      console.log(`[WebSocket] Cliente conectado: ${socket.id}`);

      // Autenticar usuário
      socket.on('authenticate', (userId: number) => {
        this.registerUserConnection(userId, socket.id);
        console.log(`[WebSocket] Usuário ${userId} autenticado`);

        // Enviar notificações pendentes
        this.sendPendingNotifications(userId, socket);
      });

      // Marcar notificação como lida
      socket.on('mark_as_read', (notificationId: string) => {
        this.markNotificationAsRead(notificationId);
      });

      // Limpar todas as notificações
      socket.on('clear_all', (userId: number) => {
        this.clearNotifications(userId);
      });

      // Desconectar
      socket.on('disconnect', () => {
        this.unregisterUserConnection(socket.id);
        console.log(`[WebSocket] Cliente desconectado: ${socket.id}`);
      });
    });
  }

  /**
   * Notificar novo lead encontrado
   */
  async notifyNewLead(userId: number, lead: any, source: string) {
    const notification: LeadNotification = {
      id: `lead-${Date.now()}-${Math.random()}`,
      type: 'new_lead',
      title: `🎯 Novo Lead Encontrado`,
      message: `${lead.name || 'Cliente'} está buscando imóvel em ${lead.city || 'Nova Santa Rita'} via ${source}`,
      lead: {
        name: lead.name || 'Cliente Anônimo',
        phone: lead.phone,
        email: lead.email,
        source,
        foundAt: new Date(),
      },
      timestamp: new Date(),
      read: false,
    };

    // Armazenar notificação
    this.storeNotification(userId, notification);

    // Enviar via WebSocket se usuário conectado
    this.broadcastToUser(userId, 'new_lead', notification);

    // Notificar via push também
    await notifyOwner({
      title: notification.title,
      content: notification.message,
    });
  }

  /**
   * Notificar lead convertido
   */
  async notifyLeadConverted(userId: number, lead: any) {
    const notification: LeadNotification = {
      id: `converted-${Date.now()}-${Math.random()}`,
      type: 'lead_converted',
      title: `✅ Lead Convertido`,
      message: `${lead.name} foi convertido em cliente! Parabéns! 🎉`,
      lead: {
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        source: lead.source,
        foundAt: new Date(),
      },
      timestamp: new Date(),
      read: false,
    };

    this.storeNotification(userId, notification);
    this.broadcastToUser(userId, 'lead_converted', notification);

    await notifyOwner({
      title: notification.title,
      content: notification.message,
    });
  }

  /**
   * Notificar busca concluída
   */
  async notifySearchCompleted(userId: number, searchName: string, leadsFound: number) {
    const notification: LeadNotification = {
      id: `search-${Date.now()}-${Math.random()}`,
      type: 'search_completed',
      title: `🔍 Busca Concluída`,
      message: `Busca "${searchName}" encontrou ${leadsFound} leads`,
      timestamp: new Date(),
      read: false,
    };

    this.storeNotification(userId, notification);
    this.broadcastToUser(userId, 'search_completed', notification);
  }

  /**
   * Notificar erro
   */
  async notifyError(userId: number, errorMessage: string) {
    const notification: LeadNotification = {
      id: `error-${Date.now()}-${Math.random()}`,
      type: 'error',
      title: `❌ Erro na Busca`,
      message: errorMessage,
      timestamp: new Date(),
      read: false,
    };

    this.storeNotification(userId, notification);
    this.broadcastToUser(userId, 'error', notification);
  }

  /**
   * Registrar conexão de usuário
   */
  private registerUserConnection(userId: number, socketId: string) {
    if (!this.userConnections.has(userId)) {
      this.userConnections.set(userId, []);
    }

    const connections = this.userConnections.get(userId)!;
    connections.push({
      userId,
      socketId,
      connectedAt: new Date(),
    });
  }

  /**
   * Desregistrar conexão de usuário
   */
  private unregisterUserConnection(socketId: string) {
    const entriesToDelete: number[] = [];
    this.userConnections.forEach((connections, userId) => {
      const filtered = connections.filter((c: UserConnection) => c.socketId !== socketId);
      if (filtered.length === 0) {
        entriesToDelete.push(userId);
      } else {
        this.userConnections.set(userId, filtered);
      }
    });
    entriesToDelete.forEach((userId) => this.userConnections.delete(userId));
  }

  /**
   * Enviar notificação para usuário
   */
  private broadcastToUser(userId: number, event: string, data: any) {
    if (!this.io) return;

    const connections = this.userConnections.get(userId);
    if (!connections) return;

    connections.forEach((conn) => {
      this.io!.to(conn.socketId).emit(event, data);
    });
  }

  /**
   * Armazenar notificação
   */
  private storeNotification(userId: number, notification: LeadNotification) {
    if (!this.notifications.has(userId)) {
      this.notifications.set(userId, []);
    }

    const notifications = this.notifications.get(userId)!;
    notifications.unshift(notification);

    // Limitar número de notificações armazenadas
    if (notifications.length > this.maxNotificationsPerUser) {
      notifications.pop();
    }
  }

  /**
   * Enviar notificações pendentes
   */
  private sendPendingNotifications(userId: number, socket: Socket) {
    const notifications = this.notifications.get(userId) || [];
    socket.emit('pending_notifications', notifications);
  }

  /**
   * Marcar notificação como lida
   */
  private markNotificationAsRead(notificationId: string) {
    this.notifications.forEach((notifications: LeadNotification[]) => {
      const notification = notifications.find((n: LeadNotification) => n.id === notificationId);
      if (notification) {
        notification.read = true;
      }
    });
  }

  /**
   * Limpar notificações do usuário
   */
  private clearNotifications(userId: number) {
    this.notifications.delete(userId);
  }

  /**
   * Obter notificações do usuário
   */
  getNotifications(userId: number): LeadNotification[] {
    return this.notifications.get(userId) || [];
  }

  /**
   * Obter status de conexões
   */
  getStatus() {
    let totalConnections = 0;
    let totalNotifications = 0;
    
    this.userConnections.forEach((conns: UserConnection[]) => {
      totalConnections += conns.length;
    });
    
    this.notifications.forEach((notifs: LeadNotification[]) => {
      totalNotifications += notifs.length;
    });
    
    return {
      totalUsers: this.userConnections.size,
      totalConnections,
      totalNotifications,
    };
  }
}

// Exportar instância única
export const wsNotificationManager = new WebSocketNotificationManager();
