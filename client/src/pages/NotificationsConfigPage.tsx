import { useState, useEffect } from 'react';
import { Bell, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

/**
 * Página de Configuração de Notificações
 * Dark Mode Luxuoso
 */

export default function NotificationsConfigPage() {
  const [deviceToken, setDeviceToken] = useState('');
  const [notificationSettings, setNotificationSettings] = useState({
    newLeads: true,
    newProperties: true,
    scheduleUpdates: true,
    messages: true,
    promotions: false,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    // Carregar token do localStorage
    const token = localStorage.getItem('firebase_device_token');
    if (token) {
      setDeviceToken(token);
    }

    // Carregar configurações do localStorage
    const settings = localStorage.getItem('notification_settings');
    if (settings) {
      setNotificationSettings(JSON.parse(settings));
    }
  }, []);

  const handleToggle = (key: keyof typeof notificationSettings) => {
    setNotificationSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Salvar em localStorage
      localStorage.setItem('notification_settings', JSON.stringify(notificationSettings));

      setSaveStatus('success');
      setSaveMessage('✅ Configurações de notificações salvas com sucesso!');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      setSaveStatus('error');
      setSaveMessage('❌ Erro ao salvar configurações');
    } finally {
      setIsSaving(false);
    }
  };

  const requestPermission = async () => {
    try {
      if (!('Notification' in window)) {
        setSaveStatus('error');
        setSaveMessage('❌ Seu navegador não suporta notificações');
        return;
      }

      if (Notification.permission === 'granted') {
        setSaveStatus('success');
        setSaveMessage('✅ Notificações já estão ativadas');
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setSaveStatus('success');
        setSaveMessage('✅ Notificações ativadas com sucesso!');
      } else {
        setSaveStatus('error');
        setSaveMessage('❌ Permissão de notificações foi negada');
      }
    } catch (error) {
      setSaveStatus('error');
      setSaveMessage('❌ Erro ao solicitar permissão');
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <Bell className="text-accent" size={24} />
            <div>
              <h1 className="text-2xl font-montserrat font-bold text-foreground">Notificações</h1>
              <p className="text-sm text-muted-foreground mt-1">Configure suas preferências</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Device Token Info */}
        {deviceToken && (
          <div className="rounded-xl backdrop-blur-md bg-emerald-500/10 border border-emerald-500/30 p-6">
            <div className="flex items-start gap-3">
              <CheckCircle className="text-emerald-400 flex-shrink-0 mt-1" size={20} />
              <div>
                <h3 className="font-montserrat font-bold text-emerald-200 mb-1">✅ Dispositivo Registrado</h3>
                <p className="text-xs text-emerald-100/70 font-roboto font-mono break-all">
                  {deviceToken.substring(0, 50)}...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Notification Preferences */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-6">
          <h2 className="font-montserrat font-bold text-foreground text-lg">Preferências de Notificações</h2>

          <div className="space-y-4">
            {/* New Leads */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
              <div>
                <p className="font-roboto font-medium text-foreground">🎯 Novos Leads</p>
                <p className="text-xs text-muted-foreground mt-1">Notifique quando novos leads forem encontrados</p>
              </div>
              <Switch
                checked={notificationSettings.newLeads}
                onChange={() => handleToggle('newLeads')}
              />
            </div>

            {/* New Properties */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
              <div>
                <p className="font-roboto font-medium text-foreground">🏠 Novos Imóveis</p>
                <p className="text-xs text-muted-foreground mt-1">Notifique quando novos imóveis forem adicionados</p>
              </div>
              <Switch
                checked={notificationSettings.newProperties}
                onChange={() => handleToggle('newProperties')}
              />
            </div>

            {/* Schedule Updates */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
              <div>
                <p className="font-roboto font-medium text-foreground">📅 Atualizações de Agendamento</p>
                <p className="text-xs text-muted-foreground mt-1">Notifique sobre confirmações e mudanças de agendamento</p>
              </div>
              <Switch
                checked={notificationSettings.scheduleUpdates}
                onChange={() => handleToggle('scheduleUpdates')}
              />
            </div>

            {/* Messages */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
              <div>
                <p className="font-roboto font-medium text-foreground">💬 Mensagens</p>
                <p className="text-xs text-muted-foreground mt-1">Notifique sobre mensagens de clientes</p>
              </div>
              <Switch
                checked={notificationSettings.messages}
                onChange={() => handleToggle('messages')}
              />
            </div>

            {/* Promotions */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
              <div>
                <p className="font-roboto font-medium text-foreground">🎁 Promoções</p>
                <p className="text-xs text-muted-foreground mt-1">Notifique sobre promoções e ofertas especiais</p>
              </div>
              <Switch
                checked={notificationSettings.promotions}
                onChange={() => handleToggle('promotions')}
              />
            </div>
          </div>

          {/* Status Message */}
          {saveStatus !== 'idle' && (
            <div
              className={`rounded-lg p-4 flex items-center gap-3 ${
                saveStatus === 'success'
                  ? 'bg-emerald-500/20 border border-emerald-500/50'
                  : 'bg-red-500/20 border border-red-500/50'
              }`}
            >
              {saveStatus === 'success' ? (
                <CheckCircle className="text-emerald-400 flex-shrink-0" size={20} />
              ) : (
                <AlertCircle className="text-red-400 flex-shrink-0" size={20} />
              )}
              <p className={`text-sm font-roboto ${saveStatus === 'success' ? 'text-emerald-200' : 'text-red-200'}`}>
                {saveMessage}
              </p>
            </div>
          )}

          {/* Save Button */}
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold h-12 disabled:opacity-50"
          >
            <Save size={18} className="mr-2" />
            {isSaving ? 'Salvando...' : 'Salvar Preferências'}
          </Button>
        </div>

        {/* Permission Section */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <h2 className="font-montserrat font-bold text-foreground text-lg">Permissões</h2>

          <p className="text-sm text-foreground/70 font-roboto">
            Para receber notificações push, você precisa permitir que o navegador envie notificações.
          </p>

          <Button
            onClick={requestPermission}
            className="w-full bg-accent/20 hover:bg-accent/30 text-accent font-montserrat font-bold h-12 border border-accent/50"
          >
            <Bell size={18} className="mr-2" />
            Ativar Notificações
          </Button>

          <div className="rounded-lg bg-muted/30 p-4 space-y-2">
            <h3 className="font-roboto font-medium text-foreground text-sm">Status Atual:</h3>
            <p className="text-xs text-foreground/70 font-roboto">
              {typeof window !== 'undefined' && 'Notification' in window
                ? `Notificações: ${Notification.permission === 'granted' ? '✅ Ativadas' : Notification.permission === 'denied' ? '❌ Bloqueadas' : '⏳ Pendente'}`
                : '⚠️ Navegador não suporta notificações'}
            </p>
          </div>
        </div>

        {/* Info Box */}
        <div className="rounded-xl backdrop-blur-md bg-blue-500/10 border border-blue-500/30 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-blue-400 flex-shrink-0 mt-1" size={20} />
            <div>
              <h3 className="font-montserrat font-bold text-blue-200 mb-2">ℹ️ Informações</h3>
              <p className="text-xs text-blue-100/80 font-roboto">
                As notificações push funcionam mesmo quando o app está fechado. Você receberá alertas em tempo real sobre leads, imóveis e agendamentos.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
