import { useState, useEffect } from 'react';
import { Zap, Save, Play, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { trpc } from '@/lib/trpc';

/**
 * Página de Gerenciador de Automações
 * Dark Mode Luxuoso
 */

export default function AutomationManagerPage() {
  const [automationSettings, setAutomationSettings] = useState({
    newLeadsEnabled: true,
    newPropertiesEnabled: true,
    newSchedulesEnabled: true,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [saveMessage, setSaveMessage] = useState('');
  const [testingType, setTestingType] = useState<'lead' | 'property' | 'schedule' | null>(null);

  // Queries e Mutations
  const getConfigQuery = trpc.automation.getConfig.useQuery();
  const updateConfigMutation = trpc.automation.updateConfig.useMutation();
  const testAutomationMutation = trpc.automation.testAutomation.useMutation();

  // Carregar configurações ao montar
  useEffect(() => {
    if (getConfigQuery.data?.config) {
      setAutomationSettings({
        newLeadsEnabled: getConfigQuery.data.config.newLeadsEnabled,
        newPropertiesEnabled: getConfigQuery.data.config.newPropertiesEnabled,
        newSchedulesEnabled: getConfigQuery.data.config.newSchedulesEnabled,
      });
    }
  }, [getConfigQuery.data]);

  const handleToggle = (key: keyof typeof automationSettings) => {
    setAutomationSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateConfigMutation.mutateAsync(automationSettings);
      setSaveStatus('success');
      setSaveMessage('✅ Configurações de automações salvas com sucesso!');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      setSaveStatus('error');
      setSaveMessage('❌ Erro ao salvar configurações');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestAutomation = async (type: 'lead' | 'property' | 'schedule') => {
    setTestingType(type);
    try {
      const result = await testAutomationMutation.mutateAsync({ type });
      setSaveStatus(result.success ? 'success' : 'error');
      setSaveMessage(result.message);
      setTimeout(() => setSaveStatus('idle'), 4000);
    } catch (error) {
      setSaveStatus('error');
      setSaveMessage('❌ Erro ao testar automação');
    } finally {
      setTestingType(null);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <Zap className="text-accent" size={24} />
            <div>
              <h1 className="text-2xl font-montserrat font-bold text-foreground">Automações</h1>
              <p className="text-sm text-muted-foreground mt-1">Configure notificações automáticas</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Automation Settings */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-6">
          <h2 className="font-montserrat font-bold text-foreground text-lg">Ativar/Desativar Automações</h2>

          <div className="space-y-4">
            {/* New Leads */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
              <div>
                <p className="font-roboto font-medium text-foreground">🎯 Novos Leads</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Enviar notificação automática quando um novo lead for adicionado
                </p>
              </div>
              <Switch
                checked={automationSettings.newLeadsEnabled}
                onChange={() => handleToggle('newLeadsEnabled')}
              />
            </div>

            {/* New Properties */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
              <div>
                <p className="font-roboto font-medium text-foreground">🏠 Novos Imóveis</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Enviar notificação automática quando um novo imóvel for cadastrado
                </p>
              </div>
              <Switch
                checked={automationSettings.newPropertiesEnabled}
                onChange={() => handleToggle('newPropertiesEnabled')}
              />
            </div>

            {/* New Schedules */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
              <div>
                <p className="font-roboto font-medium text-foreground">📅 Novos Agendamentos</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Enviar notificação automática quando um novo agendamento for criado
                </p>
              </div>
              <Switch
                checked={automationSettings.newSchedulesEnabled}
                onChange={() => handleToggle('newSchedulesEnabled')}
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
            {isSaving ? 'Salvando...' : 'Salvar Configurações'}
          </Button>
        </div>

        {/* Test Automations */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-6">
          <h2 className="font-montserrat font-bold text-foreground text-lg">Testar Automações</h2>

          <p className="text-sm text-foreground/70 font-roboto">
            Clique em um dos botões abaixo para enviar uma notificação de teste e verificar se as automações estão funcionando corretamente.
          </p>

          <div className="grid grid-cols-1 gap-3">
            {/* Test New Lead */}
            <Button
              onClick={() => handleTestAutomation('lead')}
              disabled={testingType !== null}
              className="w-full bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 font-montserrat font-bold h-12 border border-blue-500/50 disabled:opacity-50"
            >
              <Play size={18} className="mr-2" />
              {testingType === 'lead' ? 'Testando...' : 'Testar Notificação de Novo Lead'}
            </Button>

            {/* Test New Property */}
            <Button
              onClick={() => handleTestAutomation('property')}
              disabled={testingType !== null}
              className="w-full bg-green-500/20 hover:bg-green-500/30 text-green-300 font-montserrat font-bold h-12 border border-green-500/50 disabled:opacity-50"
            >
              <Play size={18} className="mr-2" />
              {testingType === 'property' ? 'Testando...' : 'Testar Notificação de Novo Imóvel'}
            </Button>

            {/* Test New Schedule */}
            <Button
              onClick={() => handleTestAutomation('schedule')}
              disabled={testingType !== null}
              className="w-full bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 font-montserrat font-bold h-12 border border-purple-500/50 disabled:opacity-50"
            >
              <Play size={18} className="mr-2" />
              {testingType === 'schedule' ? 'Testando...' : 'Testar Notificação de Novo Agendamento'}
            </Button>
          </div>
        </div>

        {/* Info Box */}
        <div className="rounded-xl backdrop-blur-md bg-blue-500/10 border border-blue-500/30 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-blue-400 flex-shrink-0 mt-1" size={20} />
            <div>
              <h3 className="font-montserrat font-bold text-blue-200 mb-2">ℹ️ Como Funciona</h3>
              <p className="text-xs text-blue-100/80 font-roboto">
                Quando você adiciona um novo lead, imóvel ou agendamento, uma notificação push será enviada automaticamente para todos os dispositivos inscritos no tópico de notificações. As automações funcionam 24/7 e não requerem intervenção manual.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
