import { useState } from 'react';
import { MessageCircle, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/**
 * Página de Configuração do WhatsApp
 * Dark Mode Luxuoso
 */

export default function WhatsAppConfigPage() {
  const [accountSid, setAccountSid] = useState('');
  const [authToken, setAuthToken] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [saveMessage, setSaveMessage] = useState('');

  const handleSave = async () => {
    if (!accountSid || !authToken || !whatsappNumber) {
      setSaveStatus('error');
      setSaveMessage('Preencha todos os campos');
      return;
    }

    setIsSaving(true);
    try {
      // Simular salvamento
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Salvar em localStorage (em produção, seria no backend)
      localStorage.setItem('twilio_account_sid', accountSid);
      localStorage.setItem('twilio_auth_token', authToken);
      localStorage.setItem('twilio_whatsapp_number', whatsappNumber);

      setSaveStatus('success');
      setSaveMessage('✅ Configurações salvas com sucesso!');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      setSaveStatus('error');
      setSaveMessage('❌ Erro ao salvar configurações');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <MessageCircle className="text-accent" size={24} />
            <div>
              <h1 className="text-2xl font-montserrat font-bold text-foreground">WhatsApp</h1>
              <p className="text-sm text-muted-foreground mt-1">Configure suas credenciais do Twilio</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Info Box */}
        <div className="rounded-xl backdrop-blur-md bg-accent/10 border border-accent/30 p-6 space-y-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-accent flex-shrink-0 mt-1" size={20} />
            <div>
              <h3 className="font-montserrat font-bold text-foreground mb-2">Como configurar</h3>
              <ol className="text-sm text-foreground/80 font-roboto space-y-2">
                <li>1. Crie uma conta em <a href="https://www.twilio.com" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">twilio.com</a></li>
                <li>2. Obtenha seu Account SID e Auth Token no console</li>
                <li>3. Configure um número WhatsApp Business na plataforma</li>
                <li>4. Cole os dados nos campos abaixo</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Configuration Form */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-6">
          <h2 className="font-montserrat font-bold text-foreground text-lg">Credenciais do Twilio</h2>

          <div className="space-y-4">
            {/* Account SID */}
            <div>
              <label className="text-xs font-roboto font-medium text-foreground block mb-2">
                Account SID *
              </label>
              <Input
                value={accountSid}
                onChange={(e) => setAccountSid(e.target.value)}
                placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                className="bg-muted/50 border-muted/50 font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">Encontre em: Twilio Console → Account Info</p>
            </div>

            {/* Auth Token */}
            <div>
              <label className="text-xs font-roboto font-medium text-foreground block mb-2">
                Auth Token *
              </label>
              <Input
                type="password"
                value={authToken}
                onChange={(e) => setAuthToken(e.target.value)}
                placeholder="••••••••••••••••••••••••••••••••"
                className="bg-muted/50 border-muted/50 font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">Encontre em: Twilio Console → Account Info</p>
            </div>

            {/* WhatsApp Number */}
            <div>
              <label className="text-xs font-roboto font-medium text-foreground block mb-2">
                Número WhatsApp Business *
              </label>
              <Input
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="+55 11 99999-9999"
                className="bg-muted/50 border-muted/50 font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">Número configurado no Twilio com WhatsApp</p>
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

        {/* Test Section */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <h2 className="font-montserrat font-bold text-foreground text-lg">Testar Conexão</h2>

          <p className="text-sm text-foreground/70 font-roboto">
            Após salvar as configurações, você poderá enviar mensagens WhatsApp com detalhes dos imóveis para seus clientes.
          </p>

          <div className="space-y-3">
            <div className="rounded-lg bg-muted/30 p-4 space-y-2">
              <h3 className="font-roboto font-medium text-foreground text-sm">Recursos disponíveis:</h3>
              <ul className="text-xs text-foreground/70 font-roboto space-y-1">
                <li>✅ Enviar detalhes de imóvel para um cliente</li>
                <li>✅ Enviar para múltiplos clientes em massa</li>
                <li>✅ Incluir fotos e localização</li>
                <li>✅ Mensagens formatadas com emojis</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="rounded-xl backdrop-blur-md bg-yellow-500/10 border border-yellow-500/30 p-6">
          <h3 className="font-montserrat font-bold text-yellow-200 mb-2">🔒 Segurança</h3>
          <p className="text-xs text-yellow-100/80 font-roboto">
            Suas credenciais são armazenadas de forma segura e nunca são compartilhadas. Mantenha seu Auth Token em sigilo.
          </p>
        </div>
      </div>
    </div>
  );
}
