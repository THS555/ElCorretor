import { useState } from 'react';
import { Settings, Download, Database, Bell, Shield, Info, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';

/**
 * Design: Dark Mode Luxuoso
 * - Seções de configuração com cards
 * - Opções de sincronização e importação
 * - Informações do app
 */

export default function ConfigPage() {
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'done'>('idle');

  const handleSync = async () => {
    setSyncStatus('syncing');
    setTimeout(() => setSyncStatus('done'), 2000);
    setTimeout(() => setSyncStatus('idle'), 3000);
  };

  const [, navigate] = useLocation();

  const handleImportKenlo = () => {
    navigate('/kenlo-import');
  };

  const handleApiConfig = () => {
    navigate('/api-config');
  };

  const configSections = [
    {
      title: 'APIs',
      icon: Key,
      items: [
        {
          label: 'Configurar APIs',
          description: 'Gerenciar tokens de integracao (Facebook, Instagram, Pipedrive, RD Station, WhatsApp, Google Maps)',
          action: 'Configurar',
          onClick: handleApiConfig,
        },
      ],
    },
    {
      title: 'Dados',
      icon: Database,
      items: [
        {
          label: 'Importar Kenlo',
          description: 'Sincronize seus imóveis do arquivo Kenlo',
          action: 'Importar',
          onClick: handleImportKenlo,
        },
        {
          label: 'Sincronizar Offline',
          description: 'Baixar dados para uso offline',
          action: syncStatus === 'syncing' ? 'Sincronizando...' : syncStatus === 'done' ? '✓ Sincronizado' : 'Sincronizar',
          onClick: handleSync,
          disabled: syncStatus !== 'idle',
        },
      ],
    },
    {
      title: 'Notificações',
      icon: Bell,
      items: [
        {
          label: 'Alertas de Clientes',
          description: 'Receber notificações de novos clientes',
          toggle: true,
        },
        {
          label: 'Atualizações de Imóveis',
          description: 'Notificar quando imóveis forem atualizados',
          toggle: true,
        },
      ],
    },
    {
      title: 'Segurança',
      icon: Shield,
      items: [
        {
          label: 'Autenticação',
          description: 'Proteger app com senha ou biometria',
          action: 'Configurar',
          onClick: () => console.log('Configurar autenticação'),
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <h1 className="text-2xl font-montserrat font-bold text-foreground">Configurações</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Config Sections */}
        {configSections.map((section) => {
          const Icon = section.icon;
          return (
            <div key={section.title} className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-primary/20 border border-primary/30">
                  <Icon size={18} className="text-primary" />
                </div>
                <h2 className="font-montserrat font-bold text-foreground">{section.title}</h2>
              </div>

              <div className="space-y-2">
                {section.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 flex items-center justify-between hover:border-primary/50 transition-all duration-300"
                  >
                    <div className="flex-1">
                      <p className="font-roboto font-medium text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                    </div>

                    {'toggle' in item ? (
                      <input
                        type="checkbox"
                        defaultChecked
                        className="w-5 h-5 rounded cursor-pointer accent-primary"
                      />
                    ) : (
                      <Button
                        onClick={item.onClick}
                        disabled={'disabled' in item && item.disabled}
                        variant="outline"
                        size="sm"
                        className={`border-primary/50 text-primary hover:bg-primary/10 font-roboto font-medium ${
                          'disabled' in item && item.disabled ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        {'action' in item && item.action}
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* About Section */}
        <div className="space-y-3 pt-6 border-t border-border">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-accent/20 border border-accent/30">
              <Info size={18} className="text-accent" />
            </div>
            <h2 className="font-montserrat font-bold text-foreground">Sobre</h2>
          </div>

          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Versão do App</p>
              <p className="font-roboto font-bold text-foreground">1.0.0</p>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Última Sincronização</p>
              <p className="font-roboto font-bold text-foreground">Hoje, 14:30</p>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Espaço Usado</p>
              <p className="font-roboto font-bold text-foreground">245 MB</p>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="space-y-3 pt-6 border-t border-border">
          <h2 className="font-montserrat font-bold text-accent">Zona de Perigo</h2>
          <div className="rounded-xl backdrop-blur-md bg-accent/10 border border-accent/30 p-4 space-y-3">
            <p className="text-sm text-accent/80">Essas ações não podem ser desfeitas</p>
            <Button
              variant="outline"
              className="w-full border-accent/50 text-accent hover:bg-accent/10 font-roboto font-bold"
            >
              Limpar Cache
            </Button>
            <Button
              variant="outline"
              className="w-full border-destructive/50 text-destructive hover:bg-destructive/10 font-roboto font-bold"
            >
              Resetar App
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
