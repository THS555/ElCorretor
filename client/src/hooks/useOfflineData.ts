import { useState, useEffect } from 'react';

/**
 * Hook para gerenciar dados offline usando localStorage (pode ser expandido para IndexedDB)
 * Fallback transparente: tenta buscar do servidor, se falhar ou estiver offline, usa o cache local.
 */
export function useOfflineData<T>(key: string, fetchData: () => Promise<T>) {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [isOffline, setIsOffline] = useState(!navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setIsOffline(false);
        const handleOffline = () => setIsOffline(true);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                // Tentar carregar do servidor
                const result = await fetchData();
                setData(result);
                // Atualizar cache local
                localStorage.setItem(`cache_${key}`, JSON.stringify(result));
                localStorage.setItem(`cache_${key}_ts`, new Date().toISOString());
            } catch (err) {
                console.warn(`[OfflineData] Falha ao carregar ${key} do servidor, tentando cache...`, err);
                // Fallback para o cache local
                const cachedContent = localStorage.getItem(`cache_${key}`);
                if (cachedContent) {
                    setData(JSON.parse(cachedContent));
                    setError(null);
                } else {
                    setError(err as Error);
                }
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [key, fetchData, isOffline]);

    return { data, loading, error, isOffline };
}

/**
 * Utilitário para salvar alterações offline
 */
export async function saveOfflineChange(entity: string, action: 'CREATE' | 'UPDATE' | 'DELETE', data: any) {
    const pendingChanges = JSON.parse(localStorage.getItem('pending_offline_changes') || '[]');
    pendingChanges.push({
        id: Date.now(),
        entity,
        action,
        data,
        timestamp: new Date().toISOString()
    });
    localStorage.setItem('pending_offline_changes', JSON.stringify(pendingChanges));

    // Se estiver online, tentar sincronizar imediatamente
    if (navigator.onLine) {
        // Sincronização automática em background seria implementada aqui
    }
}
