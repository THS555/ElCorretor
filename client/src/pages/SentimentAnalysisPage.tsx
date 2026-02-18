import { useState } from 'react';
import { MessageCircle, Send, Zap, TrendingUp, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';

/**
 * Análise de Sentimento - Analisar conversas com leads
 * Dark Mode Luxuoso com indicadores de sentimento
 */

export default function SentimentAnalysisPage() {
  const [selectedLead, setSelectedLead] = useState<string>('');
  const [messageText, setMessageText] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Mock data
  const leads = [
    { id: '1', name: 'João Silva', sentiment: 'positivo', score: 0.85 },
    { id: '2', name: 'Maria Santos', sentiment: 'neutro', score: 0.55 },
    { id: '3', name: 'Pedro Costa', sentiment: 'positivo', score: 0.92 },
  ];

  const conversationHistory = [
    {
      id: 1,
      from: 'João Silva',
      message: 'Adorei essa casa! Muito legal mesmo!',
      sentiment: 'positivo',
      score: 0.95,
      timestamp: '14:30',
    },
    {
      id: 2,
      from: 'Você',
      message: 'Fico feliz que tenha gostado! Quer agendar uma visita?',
      sentiment: 'neutro',
      score: 0.6,
      timestamp: '14:32',
    },
    {
      id: 3,
      from: 'João Silva',
      message: 'Sim, com certeza! Quando você tem disponibilidade?',
      sentiment: 'positivo',
      score: 0.88,
      timestamp: '14:35',
    },
  ];

  const handleAnalyzeMessage = async () => {
    if (!messageText.trim()) return;

    setIsAnalyzing(true);
    try {
      // Simular análise
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log('Analisando:', messageText);
      setMessageText('');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positivo':
        return 'text-green-500';
      case 'negativo':
        return 'text-red-500';
      default:
        return 'text-yellow-500';
    }
  };

  const getSentimentBg = (sentiment: string) => {
    switch (sentiment) {
      case 'positivo':
        return 'bg-green-500/20 border-green-500/30';
      case 'negativo':
        return 'bg-red-500/20 border-red-500/30';
      default:
        return 'bg-yellow-500/20 border-yellow-500/30';
    }
  };

  const getSentimentLabel = (sentiment: string) => {
    switch (sentiment) {
      case 'positivo':
        return '😊 Positivo';
      case 'negativo':
        return '😞 Negativo';
      default:
        return '😐 Neutro';
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <h1 className="text-2xl font-montserrat font-bold text-foreground">Análise de Sentimento</h1>
          <p className="text-sm text-muted-foreground mt-1">Entenda o estado emocional de seus leads</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Leads Overview */}
        <div className="space-y-3">
          <h2 className="text-lg font-montserrat font-bold text-foreground">Leads Monitorados</h2>
          <div className="grid grid-cols-1 gap-2">
            {leads.map((lead) => (
              <button
                key={lead.id}
                onClick={() => setSelectedLead(lead.id)}
                className={`rounded-lg p-3 text-left transition-all border ${
                  selectedLead === lead.id
                    ? 'bg-primary/20 border-primary/50'
                    : 'bg-muted/10 border-muted/30 hover:border-primary/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-roboto font-medium text-foreground">{lead.name}</p>
                    <p className={`text-xs font-roboto mt-1 ${getSentimentColor(lead.sentiment)}`}>
                      {getSentimentLabel(lead.sentiment)}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center">
                      <span className="text-white font-montserrat font-bold">{Math.round(lead.score * 100)}%</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Conversation */}
        {selectedLead && (
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
            <h3 className="font-montserrat font-bold text-foreground">Conversa</h3>

            {/* Messages */}
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {conversationHistory.map((msg) => (
                <div key={msg.id} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-roboto font-medium text-muted-foreground">{msg.from}</span>
                    <span className="text-xs font-roboto text-muted-foreground">{msg.timestamp}</span>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1 rounded-lg bg-muted/20 border border-muted/30 p-3">
                      <p className="text-sm text-foreground font-roboto">{msg.message}</p>
                    </div>
                    <div
                      className={`w-12 h-12 rounded-lg border flex items-center justify-center flex-shrink-0 ${getSentimentBg(msg.sentiment)}`}
                    >
                      <span className="text-xs font-roboto font-bold">{Math.round(msg.score * 100)}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="flex gap-2">
              <Input
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAnalyzeMessage()}
                placeholder="Digite uma mensagem para analisar..."
                className="bg-muted/50 border-muted/50"
              />
              <Button
                onClick={handleAnalyzeMessage}
                disabled={isAnalyzing || !messageText.trim()}
                className="bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <Zap size={18} className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Sentiment Insights */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <h3 className="font-montserrat font-bold text-foreground flex items-center gap-2">
            <TrendingUp size={20} />
            Insights de Sentimento
          </h3>

          <div className="space-y-3">
            <div className="rounded-lg bg-green-500/10 border border-green-500/30 p-3">
              <p className="text-sm font-roboto text-green-400 font-medium">
                ✅ João Silva está muito positivo (95%)
              </p>
              <p className="text-xs text-foreground/70 font-roboto mt-1">
                Sugestão: Enviar proposta de financiamento agora
              </p>
            </div>

            <div className="rounded-lg bg-yellow-500/10 border border-yellow-500/30 p-3">
              <p className="text-sm font-roboto text-yellow-400 font-medium">
                ⚠️ Maria Santos está neutra (55%)
              </p>
              <p className="text-xs text-foreground/70 font-roboto mt-1">
                Sugestão: Enviar mais informações sobre o imóvel
              </p>
            </div>

            <div className="rounded-lg bg-green-500/10 border border-green-500/30 p-3">
              <p className="text-sm font-roboto text-green-400 font-medium">
                ✅ Pedro Costa está muito positivo (92%)
              </p>
              <p className="text-xs text-foreground/70 font-roboto mt-1">
                Sugestão: Agendar visita para fechar o negócio
              </p>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="rounded-xl backdrop-blur-md bg-primary/10 border border-primary/30 p-4 space-y-2">
          <p className="text-sm font-montserrat font-bold text-primary">🤖 Como funciona</p>
          <ul className="text-xs text-foreground/80 font-roboto space-y-1 list-disc list-inside">
            <li>Analisa palavras-chave e contexto das mensagens</li>
            <li>Detecta emoções: positivo, neutro, negativo</li>
            <li>Fornece score de 0-100% para cada mensagem</li>
            <li>Sugere ações baseadas no sentimento</li>
            <li>Ajuda a identificar o melhor momento para fechar</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
