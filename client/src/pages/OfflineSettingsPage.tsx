import { useState, useEffect } from 'react';
import { WifiOff, Database, RefreshCw, CheckCircle2, AlertCircle, Trash2, Cloud, ArrowLeft } from 'lucide-react';
import { PremiumButton } from '@/components/PremiumButton';
import { useLocation } from 'wouter';

export default function OfflineSettingsPage() {
  const [, setLocation] = useLocation();
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [cacheSize, setCacheSize] = useState('0 MB');
  const [itemsCached, setItemsCached] = useState(0);

  // Simular status do cache
  useEffect(() => {
    const syncDate = localStorage.getItem('last_offline_sync');
    if (syncDate) setLastSync(new Date(syncDate).toLocaleString('pt-BR'));
  }, []);

  const handleSyncAll = async () => {
    setSyncing(true);
    // Simular processo de sincronização com IndexedDB
    setTimeout(() => {
      setSyncing(false);
      const now = new Date();
      setLastSync(now.toLocaleString('pt-BR'));
      localStorage.setItem('last_offline_sync', now.toISOString());
      setItemsCached(142);
      setCacheSize('12.4 MB');
    }, 3000);
  };

  const handleClearCache = () => {
    if (confirm('Deseja realmente limpar todos os dados offline?')) {
      localStorage.removeItem('last_offline_sync');
      setLastSync(null);
      setItemsCached(0);
      setCacheSize('0 MB');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setLocation('/')}
              className="p-2 rounded-lg bg-slate-800 border border-slate-700"
            >
              <ArrowLeft className="h-5 w-5 text-white" />
            </button>
            <h1 className="text-xl font-bold text-white">Modo Offline e Cache</h1>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {/* Status Card */}
        <div className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4">
            {lastSync ? (
              <CheckCircle2 className="h-8 w-8 text-emerald-500/20" />
            ) : (
              <AlertCircle className="h-8 w-8 text-amber-500/20" />
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-sky-500/10 flex items-center justify-center">
                <Database className="h-5 w-5 text-sky-400" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">Dados Locais</h3>
                <p className="text-sm text-slate-400">Cache em IndexedDB para uso sem internet</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-700/30">
                <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Itens Salvos</span>
                <p className="text-xl font-bold text-white">{itemsCached}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-700/30">
                <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Tamanho Cache</span>
                <p className="text-xl font-bold text-white">{cacheSize}</p>
              </div>
            </div>

            {lastSync && (
              <p className="text-xs text-slate-500 flex items-center gap-2">
                <RefreshCw size={12} /> Última sincronização: {lastSync}
              </p>
            )}
          </div>
        </div>

        {/* Sync Controls */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest px-2">Ações de Sincronização</h2>

          <div className="space-y-3">
            <PremiumButton
              onClick={handleSyncAll}
              disabled={syncing}
              icon={syncing ? RefreshCw : Cloud}
              variant="accent"
              className="w-full justify-start h-14 text-base"
            >
              {syncing ? 'Sincronizando dados...' : 'Sincronizar Tudo para Offline'}
            </PremiumButton>

            <PremiumButton
              onClick={handleClearCache}
              icon={Trash2}
              variant="secondary"
              className="w-full justify-start h-14 text-base text-slate-300"
            >
              Limpar Todos os Dados Locais
            </PremiumButton>
          </div>
        </div>

        {/* Info Box */}
        <div className="p-4 rounded-xl bg-sky-500/5 border border-sky-500/10 flex gap-4">
          <WifiOff className="h-6 w-6 text-sky-400 shrink-0" />
          <div className="space-y-1">
            <h4 className="text-white font-semibold text-sm">Por que sincronizar?</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ao sincronizar os dados, você terá acesso a todos os seus clientes e propriedades mesmo em locais sem sinal de internet. As alterações feitas offline serão enviadas automaticamente quando você estiver online.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
