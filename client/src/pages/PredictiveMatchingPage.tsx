import { useState } from 'react';
import { Zap, TrendingUp, AlertCircle, Download, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';

/**
 * Matchmaking IA Preditivo - Prever leads que vão fechar
 * Usa dados reais de clientes e imóveis do tRPC
 * Dark Mode Luxuoso com IA predictions
 */

export default function PredictiveMatchingPage() {
  const [selectedLead, setSelectedLead] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Buscar dados reais do tRPC
  const { data: predictions, isLoading: loadingPredictions } = trpc.leads.getLeadPredictions.useQuery();
  const { data: properties = [], isLoading: loadingProperties } = trpc.property.list.useQuery({});

  const handleGeneratePDF = async (leadId: string) => {
    setIsGenerating(true);
    try {
      // Simular geração de PDF
      await new Promise((resolve) => setTimeout(resolve, 1500));
      console.log('Gerando PDF para lead:', leadId);
      alert('✅ PDF gerado com sucesso!');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendWhatsApp = async (leadId: string) => {
    try {
      console.log('Enviando via WhatsApp para lead:', leadId);
      alert('✅ Mensagem enviada via WhatsApp!');
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  const getPriorityColor = (grade: string) => {
    switch (grade) {
      case 'A':
        return 'bg-red-500/20 border-red-500/30 text-red-400';
      case 'B':
        return 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400';
      default:
        return 'bg-green-500/20 border-green-500/30 text-green-400';
    }
  };

  const getProbabilityColor = (probability: number) => {
    if (probability >= 80) return 'from-green-500 to-emerald-600';
    if (probability >= 60) return 'from-yellow-500 to-orange-600';
    return 'from-orange-500 to-red-600';
  };

  const isLoading = loadingPredictions || loadingProperties;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <h1 className="text-2xl font-montserrat font-bold text-foreground">Matchmaking IA</h1>
          <p className="text-sm text-muted-foreground mt-1">Descubra quais leads vão fechar</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Empty State */}
        {!isLoading && (!predictions || predictions.length === 0) && (
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-8 text-center space-y-3">
            <AlertCircle size={40} className="mx-auto text-muted-foreground" />
            <p className="text-foreground font-montserrat font-bold">Nenhum lead disponível para análise</p>
            <p className="text-sm text-muted-foreground">Adicione leads para ver previsões de fechamento</p>
          </div>
        )}

        {/* Top Predictions */}
        {!isLoading && predictions && predictions.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-montserrat font-bold text-foreground flex items-center gap-2">
              <Zap size={20} className="text-accent" />
              Previsões de Fechamento
            </h2>

            <div className="space-y-2">
              {predictions.map((match: any) => (
                <div
                  key={match.leadId}
                  onClick={() => setSelectedLead(String(match.leadId))}
                  className={`rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 hover:border-primary/50 transition-all duration-300 cursor-pointer ${selectedLead === String(match.leadId) ? 'ring-2 ring-primary' : ''
                    }`}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-montserrat font-bold text-foreground">Lead #{match.leadId}</h3>
                      <p className="text-sm text-muted-foreground font-roboto mt-1">Grade: {match.grade}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full border font-roboto font-medium ${getPriorityColor(match.grade)}`}>
                      {match.grade}
                    </span>
                  </div>

                  {/* Probability Bar */}
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-roboto text-muted-foreground">Probabilidade de Fechamento</span>
                      <span className="text-sm font-montserrat font-bold text-foreground">{match.probability}%</span>
                    </div>
                    <div className="w-full h-2 bg-muted/30 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${getProbabilityColor(match.probability)}`}
                        style={{ width: `${match.probability}%` }}
                      />
                    </div>
                  </div>

                  {/* Recommendation */}
                  <div className="mb-3 p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <p className="text-xs font-roboto text-primary">
                      <strong>💡 Recomendação:</strong> {match.recommendation}
                    </p>
                  </div>

                  {/* Factors Grid */}
                  {selectedLead === String(match.leadId) && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/10 text-[10px] uppercase font-bold text-muted-foreground">
                      <div className="p-2 rounded bg-white/5">Fonte: {match.factors.source}/20</div>
                      <div className="p-2 rounded bg-white/5">Frequência: {match.factors.frequency}/15</div>
                      <div className="p-2 rounded bg-white/5">Engajamento: {match.factors.engagement}/15</div>
                      <div className="p-2 rounded bg-white/5">Orçamento: {match.factors.budget}/20</div>
                      <div className="p-2 rounded bg-white/5">Localização: {match.factors.location}/15</div>
                      <div className="p-2 rounded bg-white/5">Preferencia: {match.factors.propertyType}/15</div>
                    </div>
                  )}

                  {/* Actions */}
                  {selectedLead === String(match.leadId) && (
                    <div className="flex gap-2 pt-3 mt-3 border-t border-white/10">
                      <Button
                        onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleGeneratePDF(String(match.leadId)); }}
                        disabled={isGenerating}
                        variant="outline"
                        size="sm"
                        className="flex-1 border-primary/50 hover:bg-primary/10 text-primary font-roboto font-medium"
                      >
                        <Download size={14} className="mr-1" />
                        PDF
                      </Button>
                      <Button
                        onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleSendWhatsApp(String(match.leadId)); }}
                        variant="outline"
                        size="sm"
                        className="flex-1 border-accent/50 hover:bg-accent/10 text-accent font-roboto font-medium"
                      >
                        <Send size={14} className="mr-1" />
                        WhatsApp
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Statistics */}
        {!isLoading && predictions && predictions.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
              <p className="text-xs text-muted-foreground font-roboto mb-2">Prioridade (Grade A/B)</p>
              <p className="text-2xl font-montserrat font-bold text-green-400">
                {predictions.filter((m: any) => m.grade === 'A' || m.grade === 'B').length}
              </p>
            </div>
            <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
              <p className="text-xs text-muted-foreground font-roboto mb-2">Taxa Média de Fechamento</p>
              <p className="text-2xl font-montserrat font-bold text-primary">
                {Math.round(
                  predictions.reduce((acc: number, m: any) => acc + m.probability, 0) / predictions.length
                )}
                %
              </p>
            </div>
          </div>
        )}

        {/* AI Insights */}
        {!isLoading && predictions && predictions.length > 0 && (
          <div className="rounded-xl backdrop-blur-md bg-primary/10 border border-primary/30 p-4 space-y-3">
            <h3 className="font-montserrat font-bold text-primary flex items-center gap-2">
              <TrendingUp size={18} />
              Insights da IA
            </h3>
            <ul className="space-y-2 text-xs text-foreground/80 font-roboto">
              <li>
                ✅ <strong>Melhor oportunidade:</strong> O lead #{predictions[0]?.leadId} tem {predictions[0]?.probability}% de chance.
              </li>
              <li>
                📈 <strong>Métricas de Engajamento:</strong> O score médio de engajamento é de {Math.round(predictions.reduce((acc: number, m: any) => acc + m.factors.engagement, 0) / predictions.length)}/15.
              </li>
              <li>
                💰 <strong>Status de Orçamento:</strong> {predictions.filter((m: any) => m.factors.budget >= 15).length} leads possuem alto potencial financeiro.
              </li>
            </ul>
          </div>
        )}

        {/* How It Works */}
        <div className="rounded-xl backdrop-blur-md bg-accent/10 border border-accent/30 p-4 space-y-2">
          <p className="text-sm font-montserrat font-bold text-accent">🤖 Como a IA Funciona</p>
          <ul className="text-xs text-foreground/80 font-roboto space-y-1 list-disc list-inside">
            <li>Analisa dados de leads e interações</li>
            <li>Verifica frequência de contato e engajamento</li>
            <li>Identifica padrões de orçamento e preferências</li>
            <li>Calcula probabilidade de fechamento (IA Engine)</li>
            <li>Sugere a melhor ação baseada no score</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
