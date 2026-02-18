import admin from 'firebase-admin';

/**
 * Serviço de Firebase Cloud Messaging
 * Para enviar notificações push
 */

interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  link?: string;
  data?: Record<string, string>;
}

interface FirebaseConfig {
  projectId: string;
  privateKeyId: string;
  privateKey: string;
  clientEmail: string;
  clientId: string;
  authUri: string;
  tokenUri: string;
  authProviderX509CertUrl: string;
  clientX509CertUrl: string;
}

let firebaseApp: admin.app.App | null = null;

/**
 * Inicializar Firebase Admin SDK
 */
export function initFirebase(config: FirebaseConfig) {
  if (firebaseApp) return firebaseApp;

  try {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(config as admin.ServiceAccount),
      projectId: config.projectId,
    });

    console.log('[Firebase] Admin SDK inicializado com sucesso');
    return firebaseApp;
  } catch (error) {
    console.error('[Firebase] Erro ao inicializar:', error);
    throw error;
  }
}

/**
 * Enviar notificação para um dispositivo
 */
export async function sendNotification(
  deviceToken: string,
  payload: NotificationPayload
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    if (!firebaseApp) {
      return {
        success: false,
        error: 'Firebase não inicializado',
      };
    }

    const messaging = admin.messaging(firebaseApp);

    const message = {
      notification: {
        title: payload.title,
        body: payload.body,
      },
      webpush: {
        notification: {
          title: payload.title,
          body: payload.body,
          icon: payload.icon || '/icon-192x192.png',
          badge: payload.badge || '/badge-72x72.png',
          tag: 'elcorretor-notification',
        },
        fcmOptions: {
          link: payload.link || '/',
        },
        data: payload.data || {},
      },
      token: deviceToken,
    };

    const messageId = await messaging.send(message as admin.messaging.Message);

    return {
      success: true,
      messageId,
    };
  } catch (error) {
    console.error('[Firebase] Erro ao enviar notificação:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

/**
 * Enviar notificação para múltiplos dispositivos
 */
export async function sendNotificationBulk(
  deviceTokens: string[],
  payload: NotificationPayload
): Promise<{ success: number; failed: number; errors: string[] }> {
  const errors: string[] = [];
  let success = 0;
  let failed = 0;

  for (const token of deviceTokens) {
    const result = await sendNotification(token, payload);

    if (result.success) {
      success++;
    } else {
      failed++;
      errors.push(`${token}: ${result.error}`);
    }
  }

  return { success, failed, errors };
}

/**
 * Enviar notificação para um tópico
 */
export async function sendNotificationToTopic(
  topic: string,
  payload: NotificationPayload
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    if (!firebaseApp) {
      return {
        success: false,
        error: 'Firebase não inicializado',
      };
    }

    const messaging = admin.messaging(firebaseApp);

    const message = {
      notification: {
        title: payload.title,
        body: payload.body,
      },
      webpush: {
        notification: {
          title: payload.title,
          body: payload.body,
          icon: payload.icon || '/icon-192x192.png',
          badge: payload.badge || '/badge-72x72.png',
        },
        fcmOptions: {
          link: payload.link || '/',
        },
      },
      topic,
    };

    const messageId = await messaging.send(message as admin.messaging.Message);

    return {
      success: true,
      messageId,
    };
  } catch (error) {
    console.error('[Firebase] Erro ao enviar para tópico:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

/**
 * Inscrever dispositivo em tópico
 */
export async function subscribeToTopic(
  deviceTokens: string[],
  topic: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!firebaseApp) {
      return {
        success: false,
        error: 'Firebase não inicializado',
      };
    }

    const messaging = admin.messaging(firebaseApp);
    await messaging.subscribeToTopic(deviceTokens, topic);

    return { success: true };
  } catch (error) {
    console.error('[Firebase] Erro ao inscrever em tópico:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

/**
 * Desinscrever dispositivo de tópico
 */
export async function unsubscribeFromTopic(
  deviceTokens: string[],
  topic: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!firebaseApp) {
      return {
        success: false,
        error: 'Firebase não inicializado',
      };
    }

    const messaging = admin.messaging(firebaseApp);
    await messaging.unsubscribeFromTopic(deviceTokens, topic);

    return { success: true };
  } catch (error) {
    console.error('[Firebase] Erro ao desinscrever de tópico:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}
