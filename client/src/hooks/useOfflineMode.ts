import { useState, useEffect, useCallback } from 'react';

/**
 * Hook para gerenciamento de modo offline
 * Usa IndexedDB para armazenar dados localmente
 */

const DB_NAME = 'elcorretor-offline';
const DB_VERSION = 1;

interface OfflineData {
  properties: any[];
  clients: any[];
  leads: any[];
  tours: any[];
  pendingSync: any[];
}

export function useOfflineMode() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [pendingChanges, setPendingChanges] = useState(0);
  const [db, setDb] = useState<IDBDatabase | null>(null);

  // Inicializar IndexedDB
  useEffect(() => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('[Offline] Erro ao abrir IndexedDB');
    };

    request.onsuccess = () => {
      setDb(request.result);
      console.log('[Offline] IndexedDB inicializado');
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;

      // Criar object stores
      if (!database.objectStoreNames.contains('properties')) {
        database.createObjectStore('properties', { keyPath: 'id' });
      }
      if (!database.objectStoreNames.contains('clients')) {
        database.createObjectStore('clients', { keyPath: 'id' });
      }
      if (!database.objectStoreNames.contains('leads')) {
        database.createObjectStore('leads', { keyPath: 'id' });
      }
      if (!database.objectStoreNames.contains('tours')) {
        database.createObjectStore('tours', { keyPath: 'id' });
      }
      if (!database.objectStoreNames.contains('pendingSync')) {
        database.createObjectStore('pendingSync', { keyPath: 'id', autoIncrement: true });
      }
      if (!database.objectStoreNames.contains('mapTiles')) {
        database.createObjectStore('mapTiles', { keyPath: 'url' });
      }
    };

    // Listeners de conexão
    const handleOnline = () => {
      setIsOnline(true);
      syncData();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Salvar dados localmente
  const saveLocal = useCallback(async (storeName: string, data: any) => {
    if (!db) return;

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }, [db]);

  // Buscar dados locais
  const getLocal = useCallback(async (storeName: string, id?: string | number) => {
    if (!db) return null;

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);

      if (id) {
        const request = store.get(id);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      } else {
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      }
    });
  }, [db]);

  // Adicionar à fila de sincronização
  const queueForSync = useCallback(async (action: string, data: any) => {
    if (!db) return;

    const syncItem = {
      action,
      data,
      timestamp: new Date().toISOString(),
    };

    await saveLocal('pendingSync', syncItem);
    setPendingChanges(prev => prev + 1);
  }, [db, saveLocal]);

  // Sincronizar dados com servidor
  const syncData = useCallback(async () => {
    if (!db || !isOnline || isSyncing) return;

    setIsSyncing(true);

    try {
      // Buscar itens pendentes
      const pendingItems = await getLocal('pendingSync') as any[];

      if (pendingItems && pendingItems.length > 0) {
        for (const item of pendingItems) {
          try {
            // Enviar para o servidor
            await fetch('/api/trpc/sync', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(item),
            });

            // Remover da fila após sucesso
            const transaction = db.transaction(['pendingSync'], 'readwrite');
            const store = transaction.objectStore('pendingSync');
            store.delete(item.id);
          } catch (error) {
            console.error('[Offline] Erro ao sincronizar item:', error);
          }
        }
      }

      // Atualizar dados do servidor
      await refreshFromServer();

      setLastSync(new Date());
      setPendingChanges(0);
    } catch (error) {
      console.error('[Offline] Erro na sincronização:', error);
    } finally {
      setIsSyncing(false);
    }
  }, [db, isOnline, isSyncing, getLocal]);

  // Atualizar dados do servidor
  const refreshFromServer = useCallback(async () => {
    if (!db || !isOnline) return;

    try {
      // Buscar propriedades
      const propertiesRes = await fetch('/api/trpc/property.list');
      if (propertiesRes.ok) {
        const properties = await propertiesRes.json();
        for (const prop of properties.result?.data || []) {
          await saveLocal('properties', prop);
        }
      }

      // Buscar clientes
      const clientsRes = await fetch('/api/trpc/property.leads.list');
      if (clientsRes.ok) {
        const clients = await clientsRes.json();
        for (const client of clients.result?.data || []) {
          await saveLocal('clients', client);
        }
      }
    } catch (error) {
      console.error('[Offline] Erro ao atualizar do servidor:', error);
    }
  }, [db, isOnline, saveLocal]);

  // Cache de tiles de mapa
  const cacheMapTile = useCallback(async (url: string, blob: Blob) => {
    if (!db) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      await saveLocal('mapTiles', {
        url,
        data: reader.result,
        timestamp: new Date().toISOString(),
      });
    };
    reader.readAsDataURL(blob);
  }, [db, saveLocal]);

  // Buscar tile de mapa do cache
  const getMapTile = useCallback(async (url: string) => {
    if (!db) return null;

    const tile = await getLocal('mapTiles', url) as any;
    return tile?.data || null;
  }, [db, getLocal]);

  // Limpar cache
  const clearCache = useCallback(async () => {
    if (!db) return;

    const storeNames = ['properties', 'clients', 'leads', 'tours', 'mapTiles'];

    for (const storeName of storeNames) {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      store.clear();
    }

    console.log('[Offline] Cache limpo');
  }, [db]);

  return {
    isOnline,
    isSyncing,
    lastSync,
    pendingChanges,
    saveLocal,
    getLocal,
    queueForSync,
    syncData,
    cacheMapTile,
    getMapTile,
    clearCache,
    refreshFromServer,
  };
}
