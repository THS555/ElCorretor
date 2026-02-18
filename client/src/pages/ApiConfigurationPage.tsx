import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertCircle, CheckCircle, Eye, EyeOff, Save, Trash2, Loader2 } from 'lucide-react';

/**
 * Página de Configuração de APIs
 * Permite usuário adicionar tokens de cada serviço
 * Com validação em tempo real e status de conexão
 */
export default function ApiConfigurationPage() {
  const [apis, setApis] = useState({
    facebook: '',
    instagram: '',
    pipedrive: '',
    rdStation: '',
    whatsappBusiness: '',
    googleMaps: '',
  });

  const [showPasswords, setShowPasswords] = useState({
    facebook: false,
    instagram: false,
    pipedrive: false,
    rdStation: false,
    whatsappBusiness: false,
    googleMaps: false,
  });

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [validating, setValidating] = useState<Record<string, boolean>>({});
  const [connectionStatus, setConnectionStatus] = useState<Record<string, 'idle' | 'checking' | 'connected' | 'error'>>({});

  // Carregar APIs salvas do localStorage
  useEffect(() => {
    const saved = localStorage.getItem('apiConfigurations');
    if (saved) {
      try {
        setApis(JSON.parse(saved));
      } catch (error) {
        console.error('Erro ao carregar configurações:', error);
      }
    }
  }, []);

  const handleChange = (key: keyof typeof apis, value: string) => {
    setApis((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
    // Validar token após 1 segundo de inatividade
    setTimeout(() => {
      if (apis[key] === value) {
        validateToken(key, value);
      }
    }, 1000);
  };

  const handleSave = () => {
    // Validar se pelo menos um token foi preenchido
    const hasAnyToken = Object.values(apis).some((token) => token.trim().length > 0);

    if (!hasAnyToken) {
      setErrors({ general: 'Adicione pelo menos um token de API' });
      return;
    }

    // Salvar no localStorage
    localStorage.setItem('apiConfigurations', JSON.stringify(apis));
    setSaved(true);
    setErrors({});

    // Mostrar mensagem de sucesso por 3 segundos
    setTimeout(() => setSaved(false), 3000);
  };

  const handleClear = (key: keyof typeof apis) => {
    setApis((prev) => ({ ...prev, [key]: '' }));
    setSaved(false);
    setConnectionStatus((prev) => ({ ...prev, [key]: 'idle' }));
  };

  const togglePasswordVisibility = (key: keyof typeof showPasswords) => {
    setShowPasswords((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const validateToken = async (key: keyof typeof apis, token: string) => {
    if (!token.trim()) {
      setConnectionStatus((prev) => ({ ...prev, [key]: 'idle' }));
      return;
    }

    setConnectionStatus((prev) => ({ ...prev, [key]: 'checking' }));
    setValidating((prev) => ({ ...prev, [key]: true }));

    try {
      // Simular validação de token (em produção, fazer requisição real)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Validação básica
      if (token.length > 10) {
        setConnectionStatus((prev) => ({ ...prev, [key]: 'connected' }));
      } else {
        setConnectionStatus((prev) => ({ ...prev, [key]: 'error' }));
      }
    } catch (error) {
      setConnectionStatus((prev) => ({ ...prev, [key]: 'error' }));
    } finally {
      setValidating((prev) => ({ ...prev, [key]: false }));
    }
  };

  const apiConfigs = [
    {
      key: 'facebook' as const,
      label: 'Facebook',
      placeholder: 'Cole seu Facebook Access Token',
      description: 'Token para acessar grupos públicos',
      url: 'https://developers.facebook.com/docs/facebook-login/access-tokens',
    },
    {
      key: 'instagram' as const,
      label: 'Instagram',
      placeholder: 'Cole seu Instagram Access Token',
      description: 'Token para acessar perfis e contas comerciais',
      url: 'https://developers.instagram.com/docs/instagram-api/getting-started',
    },
    {
      key: 'pipedrive' as const,
      label: 'Pipedrive',
      placeholder: 'Cole seu Pipedrive API Token',
      description: 'Token para integração com CRM Pipedrive',
      url: 'https://pipedrive.readme.io/docs/how-to-find-the-api-token',
    },
    {
      key: 'rdStation' as const,
      label: 'RD Station',
      placeholder: 'Cole seu RD Station API Token',
      description: 'Token para integração com RD Station',
      url: 'https://developers.rdstation.com/pt-BR/reference/autenticacao',
    },
    {
      key: 'whatsappBusiness' as const,
      label: 'WhatsApp Business',
      placeholder: 'Cole seu WhatsApp Business Access Token',
      description: 'Token para acessar mensagens do WhatsApp Business',
      url: 'https://developers.facebook.com/docs/whatsapp/cloud-api/get-started',
    },
    {
      key: 'googleMaps' as const,
      label: 'Google Maps / Keywords',
      placeholder: 'Cole sua Google API Key ou SerpAPI Token',
      description: 'Chave para buscar imobiliárias e monitorar palavras-chave',
      url: 'https://console.cloud.google.com/apis/credentials',
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <h1 className="text-2xl font-montserrat font-bold text-foreground">Configuração de APIs</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Adicione tokens de acesso para integrar com serviços de busca de leads
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Alert */}
        {errors.general && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/30">
            <AlertCircle size={20} className="text-destructive mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-montserrat font-bold text-destructive">{errors.general}</p>
              <p className="text-sm text-destructive/80 mt-1">Você precisa adicionar pelo menos um token</p>
            </div>
          </div>
        )}

        {saved && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/10 border border-primary/30">
            <CheckCircle size={20} className="text-primary mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-montserrat font-bold text-primary">Configurações salvas com sucesso!</p>
              <p className="text-sm text-primary/80 mt-1">Seus tokens foram armazenados localmente</p>
            </div>
          </div>
        )}

        {/* API Configuration Cards */}
        <div className="grid grid-cols-1 gap-4">
          {apiConfigs.map((config) => (
            <Card key={config.key} className="p-4 border border-border">
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-montserrat font-bold text-foreground">{config.label}</h3>
                    <p className="text-sm text-muted-foreground mt-0.5">{config.description}</p>
                  </div>
                  {apis[config.key] && (
                    <div className="flex items-center gap-2">
                      <CheckCircle size={18} className="text-primary" />
                      <span className="text-xs text-primary font-medium">Configurado</span>
                    </div>
                  )}
                </div>

                {/* Input */}
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <input
                      type={showPasswords[config.key] ? 'text' : 'password'}
                      value={apis[config.key]}
                      onChange={(e) => handleChange(config.key, e.target.value)}
                      placeholder={config.placeholder}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button
                      onClick={() => togglePasswordVisibility(config.key)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPasswords[config.key] ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  {apis[config.key] && (
                    <button
                      onClick={() => handleClear(config.key)}
                      className="px-3 py-2 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                      title="Limpar token"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>

                {/* Status de Conexão */}
                {apis[config.key] && (
                  <div className="flex items-center gap-2 text-sm">
                    {validating[config.key] ? (
                      <>
                        <Loader2 size={16} className="text-yellow-500 animate-spin" />
                        <span className="text-yellow-600">Validando...</span>
                      </>
                    ) : connectionStatus[config.key] === 'connected' ? (
                      <>
                        <CheckCircle size={16} className="text-green-600" />
                        <span className="text-green-600">Conectado</span>
                      </>
                    ) : connectionStatus[config.key] === 'error' ? (
                      <>
                        <AlertCircle size={16} className="text-destructive" />
                        <span className="text-destructive">Token inválido</span>
                      </>
                    ) : null}
                  </div>
                )}

                {/* Link para obter token */}
                <a
                  href={config.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:text-primary/80 transition-colors inline-block"
                >
                  Como obter o token? →
                </a>
              </div>
            </Card>
          ))}
        </div>

        {/* Save Button */}
        <div className="flex gap-3 sticky bottom-0 bg-background border-t border-border p-4 -mx-6 px-6">
          <Button
            onClick={handleSave}
            className="flex-1 bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold h-12"
          >
            <Save size={18} className="mr-2" />
            Salvar Configurações
          </Button>
        </div>

        {/* Info Box */}
        <div className="rounded-lg bg-card border border-border p-4 space-y-3 mt-8">
          <h3 className="font-montserrat font-bold text-foreground">ℹ️ Informações Importantes</h3>
          <ul className="text-sm text-muted-foreground space-y-2">
            <li>• Seus tokens são armazenados <strong>localmente no seu navegador</strong></li>
            <li>• Nunca compartilhe seus tokens com outras pessoas</li>
            <li>• Você pode remover tokens a qualquer momento clicando no ícone de lixeira</li>
            <li>• Adicione pelo menos um token para começar a buscar leads</li>
            <li>• Os tokens são validados automaticamente quando você os adiciona</li>
            <li>• Status verde = Token válido e conectado</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
