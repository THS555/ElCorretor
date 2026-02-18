import React, { useState } from 'react';
import { Search, Facebook, Instagram, Plus, Loader2, CheckCircle, AlertCircle, Globe, MessageCircle, Map, TrendingUp, Building2, Zap, Merge } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { useLocation } from 'wouter';

/**
 * Design: Dark Mode Luxuoso
 * - Busca de leads em múltiplas fontes
 * - Abas para cada fonte
 * - Visualização de leads encontrados
 * - Consolidação e deduplicação de leads
 */

type SearchSource = 'facebook' | 'instagram' | 'portals' | 'whatsapp' | 'maps' | 'keywords' | 'pipedrive' | 'rdstation' | 'all';

// Funções de deduplicação (simplificadas para uso no cliente)
function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase().trim();
  const s2 = str2.toLowerCase().trim();

  if (s1 === s2) return 1;
  if (s1.length === 0 || s2.length === 0) return 0;

  const matrix: number[][] = [];

  for (let i = 0; i <= s2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= s1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= s2.length; i++) {
    for (let j = 1; j <= s1.length; j++) {
      const cost = s2.charAt(i - 1) === s1.charAt(j - 1) ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i][j - 1] + 1,
        matrix[i - 1][j] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  const distance = matrix[s2.length][s1.length];
  const maxLength = Math.max(s1.length, s2.length);
  return 1 - distance / maxLength;
}

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '');
}

function areDuplicates(lead1: any, lead2: any, threshold: number = 0.8): boolean {
  if (lead1.email && lead2.email && lead1.email.toLowerCase() === lead2.email.toLowerCase()) {
    return true;
  }

  if (lead1.phone && lead2.phone) {
    const phone1 = normalizePhone(lead1.phone);
    const phone2 = normalizePhone(lead2.phone);
    if (phone1 && phone2 && phone1 === phone2) {
      return true;
    }
  }

  if (lead1.name && lead2.name) {
    const similarity = calculateSimilarity(lead1.name, lead2.name);
    if (similarity >= threshold) {
      return true;
    }
  }

  return false;
}

function deduplicateLeads(leads: any[]): { consolidated: any[], stats: any } {
  const consolidated: any[] = [];
  const processed = new Set<number>();
  let totalDuplicates = 0;
  let totalMerged = 0;

  for (let i = 0; i < leads.length; i++) {
    if (processed.has(i)) continue;

    const original = leads[i];
    const duplicates: any[] = [];

    for (let j = i + 1; j < leads.length; j++) {
      if (processed.has(j)) continue;

      if (areDuplicates(original, leads[j], 0.8)) {
        duplicates.push(leads[j]);
        processed.add(j);
      }
    }

    if (duplicates.length > 0) {
      processed.add(i);
      let merged = { ...original };

      duplicates.forEach(dup => {
        Object.keys(dup).forEach(key => {
          if (!merged[key] || merged[key] === '') {
            merged[key] = dup[key];
          }
        });
      });

      merged.sources = [original.source, ...duplicates.map(d => d.source)];
      consolidated.push(merged);
      totalDuplicates += duplicates.length;
      totalMerged += 1;
    }
  }

  // Adicionar leads únicos
  leads.forEach((lead, idx) => {
    if (!processed.has(idx)) {
      consolidated.push(lead);
    }
  });

  return {
    consolidated,
    stats: {
      totalDuplicates,
      totalMerged,
      finalCount: consolidated.length,
      originalCount: leads.length,
    },
  };
}

export default function LeadsPage() {
  const [, navigate] = useLocation();
  const [activeSource, setActiveSource] = useState<SearchSource>('all');
  const [keywords, setKeywords] = useState<string[]>(['casa', 'terreno', 'imóvel', 'sítio']);
  const [cities, setCities] = useState<string[]>(['nova santa rita']);
  const [newKeyword, setNewKeyword] = useState('');
  const [newCity, setNewCity] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchSuccess, setSearchSuccess] = useState(false);
  const [foundLeads, setFoundLeads] = useState<any[]>([]);
  const [isDeduplicating, setIsDeduplicating] = useState(false);
  const [deduplicationStats, setDeduplicationStats] = useState<any>(null);

  // Buscar clientes sem comissão
  const leadsList = trpc.leads.listWithoutCommission.useQuery();
  const searchLeads = trpc.property.socialMedia.search.useMutation();

  const handleAddKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword)) {
      setKeywords([...keywords, newKeyword]);
      setNewKeyword('');
    }
  };

  const handleAddCity = () => {
    if (newCity.trim() && !cities.includes(newCity)) {
      setCities([...cities, newCity]);
      setNewCity('');
    }
  };

  const handleConsolidate = async () => {
    if (foundLeads.length === 0) {
      setSearchError('Nenhum lead para consolidar');
      return;
    }

    setIsDeduplicating(true);
    setSearchError(null);

    try {
      const { consolidated, stats } = deduplicateLeads(foundLeads);
      setFoundLeads(consolidated);
      setDeduplicationStats(stats);
      setSearchSuccess(true);
      setTimeout(() => setSearchSuccess(false), 3000);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro ao consolidar leads';
      setSearchError(errorMessage);
      console.error('Erro ao consolidar:', error);
    } finally {
      setIsDeduplicating(false);
    }
  };

  const handleSearch = async () => {
    setIsSearching(true);
    setSearchError(null);
    setSearchSuccess(false);
    setFoundLeads([]);
    setDeduplicationStats(null);

    try {
      if (keywords.length === 0) {
        setSearchError('Adicione pelo menos uma palavra-chave');
        setIsSearching(false);
        return;
      }

      if (cities.length === 0) {
        setSearchError('Adicione pelo menos uma cidade');
        setIsSearching(false);
        return;
      }

      const result = await searchLeads.mutateAsync({
        platform: activeSource === 'all' ? 'all' : (activeSource as any),
        keywords,
        cities,
        useRealApi: true, // Default to real scraping now that it's implemented
      });

      if (result) {
        setFoundLeads(result.leads || []);
        setSearchSuccess(true);
      }

      await leadsList.refetch();
      setTimeout(() => setSearchSuccess(false), 3000);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro ao buscar leads';
      setSearchError(errorMessage);
      console.error('Erro ao buscar leads:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const sources: Array<{ id: SearchSource; label: string; icon: React.ReactNode; color: string }> = [
    { id: 'all', label: 'Todas', icon: <Zap size={18} />, color: 'from-purple-500 to-pink-500' },
    { id: 'google', label: 'Google', icon: <Search size={18} />, color: 'from-blue-500 to-red-500' },
    { id: 'olx', label: 'OLX', icon: <Globe size={18} />, color: 'from-orange-500 to-orange-400' },
    { id: 'facebook', label: 'Facebook', icon: <Facebook size={18} />, color: 'from-blue-600 to-blue-400' },
    { id: 'instagram', label: 'Instagram', icon: <Instagram size={18} />, color: 'from-pink-600 to-orange-400' },
    { id: 'portals', label: 'Portais', icon: <Globe size={18} />, color: 'from-green-600 to-emerald-400' },
    { id: 'whatsapp', label: 'WhatsApp', icon: <MessageCircle size={18} />, color: 'from-green-500 to-teal-400' },
    { id: 'maps', label: 'Google Maps', icon: <Map size={18} />, color: 'from-red-500 to-orange-400' },
    { id: 'keywords', label: 'Palavras-chave', icon: <TrendingUp size={18} />, color: 'from-blue-500 to-cyan-400' },
    { id: 'pipedrive', label: 'Pipedrive', icon: <Building2 size={18} />, color: 'from-indigo-600 to-purple-400' },
    { id: 'rdstation', label: 'RD Station', icon: <Building2 size={18} />, color: 'from-orange-600 to-red-400' },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <h1 className="text-2xl font-montserrat font-bold text-foreground">Buscar Leads</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Encontre novos clientes em múltiplas fontes
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Tabs/Sources */}
        <div className="overflow-x-auto pb-2">
          <div className="flex gap-2 min-w-max">
            {sources.map((source) => (
              <button
                key={source.id}
                onClick={() => setActiveSource(source.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all whitespace-nowrap ${activeSource === source.id
                    ? `bg-gradient-to-r ${source.color} text-white shadow-lg`
                    : 'bg-muted/50 text-foreground hover:bg-muted'
                  }`}
              >
                {source.icon}
                {source.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search Configuration */}
        <Card className="p-6 space-y-4 border border-border">
          <h2 className="font-montserrat font-bold text-foreground">Configurar Busca</h2>

          {/* Keywords */}
          <div>
            <label className="text-sm font-roboto font-medium text-foreground">Palavras-chave</label>
            <div className="flex gap-2 mt-2">
              <Input
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddKeyword()}
                placeholder="Adicionar palavra-chave"
                className="bg-muted/50 border-muted/50"
              />
              <Button
                onClick={handleAddKeyword}
                className="bg-primary hover:bg-primary/90 text-white"
              >
                <Plus size={18} />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {keywords.map((keyword) => (
                <div
                  key={keyword}
                  className="bg-primary/20 border border-primary/50 rounded-full px-3 py-1 text-sm flex items-center gap-2"
                >
                  {keyword}
                  <button
                    onClick={() => setKeywords(keywords.filter((k) => k !== keyword))}
                    className="text-primary hover:text-primary/80"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Cities */}
          <div>
            <label className="text-sm font-roboto font-medium text-foreground">Cidades</label>
            <div className="flex gap-2 mt-2">
              <Input
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddCity()}
                placeholder="Adicionar cidade"
                className="bg-muted/50 border-muted/50"
              />
              <Button
                onClick={handleAddCity}
                className="bg-primary hover:bg-primary/90 text-white"
              >
                <Plus size={18} />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {cities.map((city) => (
                <div
                  key={city}
                  className="bg-accent/20 border border-accent/50 rounded-full px-3 py-1 text-sm flex items-center gap-2"
                >
                  {city}
                  <button
                    onClick={() => setCities(cities.filter((c) => c !== city))}
                    className="text-accent hover:text-accent/80"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Messages */}
          {searchError && (
            <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/30">
              <AlertCircle size={20} className="text-destructive mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-montserrat font-bold text-destructive">Erro na busca</p>
                <p className="text-sm text-destructive/80 mt-1">{searchError}</p>
              </div>
            </div>
          )}

          {searchSuccess && (
            <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/10 border border-primary/30">
              <CheckCircle size={20} className="text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-montserrat font-bold text-primary">
                  {deduplicationStats ? 'Consolidação realizada com sucesso!' : 'Busca realizada com sucesso!'}
                </p>
                <p className="text-sm text-primary/80 mt-1">
                  {deduplicationStats ? (
                    <>
                      {deduplicationStats.totalDuplicates} duplicados removidos, {deduplicationStats.totalMerged} leads mesclados, {deduplicationStats.finalCount} leads finais
                    </>
                  ) : (
                    <>
                      {foundLeads.length} leads encontrados
                    </>
                  )}
                </p>
              </div>
            </div>
          )}

          {/* Search Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleSearch}
              disabled={isSearching || keywords.length === 0 || cities.length === 0}
              className="flex-1 bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold h-12"
            >
              {isSearching ? (
                <>
                  <Loader2 size={18} className="mr-2 animate-spin" />
                  Buscando...
                </>
              ) : (
                <>
                  <Search size={18} className="mr-2" />
                  Buscar Leads
                </>
              )}
            </Button>
            {foundLeads.length > 0 && (
              <Button
                onClick={handleConsolidate}
                disabled={isDeduplicating}
                className="flex-1 bg-gradient-to-r from-accent to-orange-600 hover:shadow-lg hover:shadow-accent/30 text-white font-montserrat font-bold h-12"
              >
                {isDeduplicating ? (
                  <>
                    <Loader2 size={18} className="mr-2 animate-spin" />
                    Consolidando...
                  </>
                ) : (
                  <>
                    <Merge size={18} className="mr-2" />
                    Consolidar
                  </>
                )}
              </Button>
            )}
          </div>
        </Card>

        {/* Results */}
        {foundLeads.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-montserrat font-bold text-foreground text-lg">Resultados da Busca</h2>
            <div className="grid grid-cols-1 gap-3">
              {foundLeads.map((lead: any, idx: number) => (
                <Card key={idx} className="p-4 border border-border hover:border-primary/50 transition-all duration-300 bg-card/40 backdrop-blur-sm group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-montserrat font-bold text-foreground text-lg group-hover:text-primary transition-colors">
                          {lead.name || lead.title || "Interessado"}
                        </h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                          {lead.platform}
                        </span>
                      </div>

                      <p className="text-sm text-foreground/80 font-roboto line-clamp-2">
                        {lead.content}
                      </p>

                      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground font-roboto">
                        {lead.phone && (
                          <div className="flex items-center gap-1">
                            <MessageCircle size={12} className="text-green-500" />
                            {lead.phone}
                          </div>
                        )}
                        {lead.city && (
                          <div className="flex items-center gap-1">
                            <Map size={12} className="text-blue-500" />
                            {lead.city}
                          </div>
                        )}
                        {lead.budget && (
                          <div className="flex items-center gap-1">
                            <TrendingUp size={12} className="text-emerald-500" />
                            Até R$ {lead.budget.toLocaleString('pt-BR')}
                          </div>
                        )}
                        {lead.propertyType && (
                          <div className="flex items-center gap-1">
                            <Building2 size={12} className="text-purple-500" />
                            {lead.propertyType}
                          </div>
                        )}
                      </div>

                      {lead.profileUrl && (
                        <a
                          href={lead.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline block pt-1 truncate"
                        >
                          Ver Perfil / Fonte
                        </a>
                      )}
                    </div>
                    <Button
                      size="sm"
                      className="bg-primary/20 hover:bg-primary text-primary hover:text-white border border-primary/30 transition-all"
                      onClick={() => navigate(`/clientes`)}
                    >
                      Salvar
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Existing Leads */}
        <div className="space-y-4">
          <h2 className="font-montserrat font-bold text-foreground text-lg">Clientes Sem Comissão</h2>
          {leadsList.isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 size={24} className="animate-spin text-primary" />
            </div>
          ) : leadsList.data && leadsList.data.length > 0 ? (
            <div className="grid grid-cols-1 gap-3">
              {leadsList.data.map((lead: any) => (
                <Card key={lead.id} className="p-4 border border-border hover:border-primary/50 transition-colors cursor-pointer">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-montserrat font-bold text-foreground">{lead.name}</h3>
                      <p className="text-sm text-muted-foreground">{lead.email}</p>
                      {lead.phone && <p className="text-sm text-muted-foreground">{lead.phone}</p>}
                    </div>
                    <Button
                      size="sm"
                      className="bg-primary hover:bg-primary/90 text-white"
                      onClick={() => navigate(`/clientes`)}
                    >
                      Atribuir
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-6 border border-border text-center">
              <p className="text-muted-foreground">Nenhum cliente sem comissão encontrado</p>
            </Card>
          )}
        </div>

        {/* Info Box */}
        <Card className="p-4 bg-card border border-border space-y-2">
          <p className="text-sm font-montserrat font-bold text-foreground">💡 Dica</p>
          <p className="text-sm text-foreground/80">
            Configure seus tokens de API em <strong>Configurações &gt; APIs</strong> para usar buscas em Pipedrive, RD Station e outras fontes
          </p>
        </Card>
      </div>
    </div>
  );
}
