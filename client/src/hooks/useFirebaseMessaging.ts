import { useEffect, useState } from 'react';
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

/**
 * Hook para usar Firebase Cloud Messaging
 */

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

interface Notification {
  title: string;
  body: string;
  timestamp: Date;
  data?: Record<string, string>;
}

export function useFirebaseMessaging(config: FirebaseConfig) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [deviceToken, setDeviceToken] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    // Verificar se o navegador suporta Service Workers e Notifications
    if (!('serviceWorker' in navigator) || !('Notification' in window)) {
      setIsSupported(false);
      setError('Seu navegador não suporta notificações push');
      return;
    }

    // Verificar permissão de notificações
    if (Notification.permission === 'denied') {
      setError('Permissão de notificações foi negada');
      return;
    }

    const initMessaging = async () => {
      try {
        // Inicializar Firebase
        const app = initializeApp(config);
        const messaging = getMessaging(app);

        // Registrar Service Worker
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
          console.log('[Firebase Messaging] Service Worker registrado:', registration);
        }

        // Pedir permissão se necessário
        if (Notification.permission === 'default') {
          const permission = await Notification.requestPermission();
          if (permission !== 'granted') {
            setError('Permissão de notificações foi negada pelo usuário');
            return;
          }
        }

        // Obter token do dispositivo
        const token = await getToken(messaging, {
          vapidKey: process.env.VITE_FIREBASE_VAPID_KEY,
        });

        if (token) {
          console.log('[Firebase Messaging] Device token obtido:', token);
          setDeviceToken(token);

          // Salvar token no localStorage
          localStorage.setItem('firebase_device_token', token);
        }

        // Receber mensagens em foreground
        onMessage(messaging, (payload) => {
          console.log('[Firebase Messaging] Mensagem recebida:', payload);

          const notification: Notification = {
            title: payload.notification?.title || 'ElCorretor',
            body: payload.notification?.body || 'Nova notificação',
            timestamp: new Date(),
            data: payload.data,
          };

          setNotifications((prev) => [notification, ...prev].slice(0, 50)); // Manter últimas 50

          // Mostrar notificação visual se quiser
          if (payload.notification) {
            new Notification(payload.notification.title || 'ElCorretor', {
              body: payload.notification.body,
              icon: '/icon-192x192.png',
              badge: '/badge-72x72.png',
            });
          }
        });

        setIsInitialized(true);
      } catch (err) {
        console.error('[Firebase Messaging] Erro ao inicializar:', err);
        setError(err instanceof Error ? err.message : 'Erro ao inicializar Firebase Messaging');
      }
    };

    initMessaging();
  }, [config]);

  const clearNotifications = () => {
    setNotifications([]);
  };

  return {
    isInitialized,
    isSupported,
    deviceToken,
    notifications,
    error,
    clearNotifications,
  };
}
