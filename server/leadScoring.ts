/**
 * Scoring Automático de Leads
 * Classifica leads por probabilidade de compra baseado em dados
 */

interface LeadScoreFactors {
  source: number; // 0-20: qualidade da fonte
  frequency: number; // 0-15: frequência de interação
  engagement: number; // 0-15: nível de engajamento
  budget: number; // 0-20: orçamento estimado
  location: number; // 0-15: localização preferida
  propertyType: number; // 0-15: tipo de imóvel procurado
}

interface LeadScore {
  leadId: string;
  totalScore: number; // 0-100
  grade: 'A' | 'B' | 'C' | 'D' | 'E'; // A=90-100, B=75-89, C=60-74, D=45-59, E=<45
  factors: LeadScoreFactors;
  probability: number; // 0-100%
  recommendation: string;
  lastUpdated: Date;
}

export class LeadScoringEngine {
  /**
   * Calcular score de um lead
   */
  calculateScore(lead: any): LeadScore {
    const factors = this.calculateFactors(lead);
    const totalScore = this.calculateTotalScore(factors);
    const grade = this.getGrade(totalScore);
    const probability = this.calculateProbability(totalScore);
    const recommendation = this.getRecommendation(grade, probability);

    return {
      leadId: lead.id,
      totalScore,
      grade,
      factors,
      probability,
      recommendation,
      lastUpdated: new Date(),
    };
  }

  /**
   * Calcular fatores de score
   */
  private calculateFactors(lead: any): LeadScoreFactors {
    return {
      source: this.scoreSource(lead.source),
      frequency: this.scoreFrequency(lead.interactionCount, lead.lastInteraction),
      engagement: this.scoreEngagement(lead.messagesSent, lead.linksClicked),
      budget: this.scoreBudget(lead.estimatedBudget),
      location: this.scoreLocation(lead.location, lead.preferredLocation),
      propertyType: this.scorePropertyType(lead.propertyTypesInterested),
    };
  }

  /**
   * Score da fonte (qualidade do canal)
   * Portais e WhatsApp têm maior probabilidade de conversão
   */
  private scoreSource(source: string): number {
    const sourceScores: Record<string, number> = {
      'Pipedrive': 20, // CRM integrado = alta qualidade
      'RD Station': 19, // CRM integrado
      'Portais': 18, // OLX, Vivastreet = alta qualidade
      'WhatsApp': 17, // Contato direto = alta qualidade
      'Google Maps': 15, // Busca orgânica
      'Palavras-chave': 14, // Monitoramento
      'Facebook': 12, // Redes sociais
      'Instagram': 11, // Redes sociais
    };

    return sourceScores[source] || 10;
  }

  /**
   * Score de frequência (quantas vezes interagiu)
   */
  private scoreFrequency(interactionCount: number = 0, lastInteraction: Date = new Date()): number {
    // Mais interações = maior score
    let score = Math.min(interactionCount * 2, 12);

    // Recência: interações recentes têm maior peso
    const daysSinceLastInteraction = Math.floor((Date.now() - lastInteraction.getTime()) / (1000 * 60 * 60 * 24));
    if (daysSinceLastInteraction <= 1) score += 3;
    else if (daysSinceLastInteraction <= 7) score += 2;
    else if (daysSinceLastInteraction <= 30) score += 1;

    return Math.min(score, 15);
  }

  /**
   * Score de engajamento (cliques, mensagens)
   */
  private scoreEngagement(messagesSent: number = 0, linksClicked: number = 0): number {
    let score = 0;

    // Mensagens enviadas
    if (messagesSent > 0) score += Math.min(messagesSent, 8);

    // Links clicados
    if (linksClicked > 0) score += Math.min(linksClicked, 7);

    return Math.min(score, 15);
  }

  /**
   * Score de orçamento (capacidade de compra)
   */
  private scoreBudget(estimatedBudget: number = 0): number {
    if (estimatedBudget >= 500000) return 20; // Alto orçamento
    if (estimatedBudget >= 300000) return 18;
    if (estimatedBudget >= 150000) return 15;
    if (estimatedBudget >= 100000) return 12;
    if (estimatedBudget > 0) return 8;
    return 5; // Orçamento desconhecido
  }

  /**
   * Score de localização (preferência geográfica)
   */
  private scoreLocation(leadLocation: string = '', preferredLocation: string = ''): number {
    let score = 0;

    // Se está em Nova Santa Rita, score máximo
    if (leadLocation?.toLowerCase().includes('nova santa rita')) score += 10;
    else if (leadLocation?.toLowerCase().includes('rs')) score += 5;
    else score += 2;

    // Se procura imóvel em Nova Santa Rita, score máximo
    if (preferredLocation?.toLowerCase().includes('nova santa rita')) score += 5;
    else if (preferredLocation?.toLowerCase().includes('rs')) score += 2;

    return Math.min(score, 15);
  }

  /**
   * Score de tipo de imóvel (interesse em tipos específicos)
   */
  private scorePropertyType(propertyTypes: string[] = []): number {
    if (!propertyTypes || propertyTypes.length === 0) return 8;

    let score = 0;

    // Mais tipos = maior interesse
    score += Math.min(propertyTypes.length * 3, 12);

    // Sítio tem score extra (maior valor = maior interesse)
    if (propertyTypes.includes('sítio')) score += 3;
    if (propertyTypes.includes('casa')) score += 2;

    return Math.min(score, 15);
  }

  /**
   * Calcular score total
   */
  private calculateTotalScore(factors: LeadScoreFactors): number {
    return (
      factors.source +
      factors.frequency +
      factors.engagement +
      factors.budget +
      factors.location +
      factors.propertyType
    );
  }

  /**
   * Obter grade (A-E)
   */
  private getGrade(score: number): 'A' | 'B' | 'C' | 'D' | 'E' {
    if (score >= 90) return 'A';
    if (score >= 75) return 'B';
    if (score >= 60) return 'C';
    if (score >= 45) return 'D';
    return 'E';
  }

  /**
   * Calcular probabilidade de conversão (%)
   */
  private calculateProbability(score: number): number {
    // Fórmula: probabilidade aumenta exponencialmente com o score
    // Score 0 = 5%, Score 100 = 95%
    return Math.round(5 + (score * 0.9));
  }

  /**
   * Obter recomendação baseada no grade
   */
  private getRecommendation(grade: string, probability: number): string {
    const recommendations: Record<string, string> = {
      'A': `🔥 PRIORIDADE MÁXIMA - Lead com ${probability}% de probabilidade de conversão. Contactar IMEDIATAMENTE!`,
      'B': `⭐ ALTA PRIORIDADE - Lead com ${probability}% de probabilidade. Contactar hoje.`,
      'C': `📞 PRIORIDADE MÉDIA - Lead com ${probability}% de probabilidade. Agendar contato.`,
      'D': `📅 PRIORIDADE BAIXA - Lead com ${probability}% de probabilidade. Agendar para depois.`,
      'E': `❄️ BAIXA QUALIDADE - Lead com ${probability}% de probabilidade. Manter em base para futuro.`,
    };

    return recommendations[grade] || '';
  }

  /**
   * Ranquear múltiplos leads
   */
  rankLeads(leads: any[]): LeadScore[] {
    return leads
      .map((lead) => this.calculateScore(lead))
      .sort((a, b) => b.totalScore - a.totalScore);
  }

  /**
   * Filtrar leads por grade
   */
  filterByGrade(leads: any[], grade: 'A' | 'B' | 'C' | 'D' | 'E'): LeadScore[] {
    return leads
      .map((lead) => this.calculateScore(lead))
      .filter((score) => score.grade === grade)
      .sort((a, b) => b.totalScore - a.totalScore);
  }

  /**
   * Obter leads de alta prioridade (A e B)
   */
  getHighPriorityLeads(leads: any[]): LeadScore[] {
    return leads
      .map((lead) => this.calculateScore(lead))
      .filter((score) => score.grade === 'A' || score.grade === 'B')
      .sort((a, b) => b.totalScore - a.totalScore);
  }

  /**
   * Obter estatísticas de scoring
   */
  getStatistics(leads: any[]): {
    totalLeads: number;
    averageScore: number;
    gradeDistribution: Record<string, number>;
    highPriorityCount: number;
  } {
    const scores = leads.map((lead) => this.calculateScore(lead));

    const gradeDistribution: Record<string, number> = {
      A: 0,
      B: 0,
      C: 0,
      D: 0,
      E: 0,
    };

    scores.forEach((score) => {
      gradeDistribution[score.grade]++;
    });

    const averageScore = scores.reduce((sum, s) => sum + s.totalScore, 0) / scores.length;
    const highPriorityCount = gradeDistribution['A'] + gradeDistribution['B'];

    return {
      totalLeads: leads.length,
      averageScore: Math.round(averageScore),
      gradeDistribution,
      highPriorityCount,
    };
  }
}

// Exportar instância única
export const leadScoringEngine = new LeadScoringEngine();
