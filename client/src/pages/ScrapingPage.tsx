import { useState } from 'react';
import { Plus, Trash2, Play, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';

/**
 * Design: Dark Mode Luxuoso
 * - Gerenciar fontes de scraping
 * - Configurar sites de imobiliárias
 * - Executar scraping manual consolidado
 */

export default function ScrapingPage() {
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [newSourceSelector, setNewSourceSelector] = useState('.property-card');
  const [isAdding, setIsAdding] = useState(false);
  const [isScrapingAll, setIsScrapingAll] = useState(false);
  const [searchCriteria, setSearchCriteria] = useState({
    city: 'Nova Santa Rita',
    minPrice: 200000,
    maxPrice: 350000,
    bedrooms: 2,
    bathrooms: 1,
    minArea: 45,
    maxArea: 150,
    propertyType: 'casa',
  });

  const BR_CURRENCY = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  const applyPreset = (type: 'Popular' | 'Investidor' | 'Terreno') => {
    if (type === 'Popular') {
      setSearchCriteria({
        ...searchCriteria,
        propertyType: 'casa',
        bedrooms: 2,
        minArea: 45,
        maxPrice: 250000,
        minPrice: 150000,
      });
    } else if (type === 'Terreno') {
      setSearchCriteria({
        ...searchCriteria,
        propertyType: 'terreno',
        minArea: 150,
        maxPrice: 200000,
        minPrice: 80000,
      });
    }
  };

  const sources = trpc.property.scrapingSources.list.useQuery();
  const addSource = trpc.property.scrapingSources.create.useMutation({});
  const deleteSource = trpc.property.scrapingSources.delete.useMutation();
  const scrapeProperties = trpc.property.scrapeProperties.useMutation();

  const handleAddSource = async () => {
    if (!newSourceName.trim() || !newSourceUrl.trim()) return;

    setIsAdding(true);
    try {
      await addSource.mutateAsync({
        name: newSourceName,
        url: newSourceUrl,
        selector: newSourceSelector,
      });
      setNewSourceName('');
      setNewSourceUrl('');
      setNewSourceSelector('.property-card');
      await sources.refetch();
    } catch (error) {
      console.error('Erro ao adicionar fonte:', error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteSource = async (id: number) => {
    try {
      await deleteSource.mutateAsync({ id });
      await sources.refetch();
    } catch (error) {
      console.error('Erro ao deletar fonte:', error);
    }
  };

  const handleScrapeAll = async () => {
    if (!sources.data || sources.data.length === 0) return;

    setIsScrapingAll(true);
    try {
      for (const source of sources.data) {
        await scrapeProperties.mutateAsync({
          sourceId: source.id,
          criteria: searchCriteria,
        });
      }
      await sources.refetch();
    } catch (error) {
      console.error('Erro ao fazer scraping em todos os sites:', error);
    } finally {
      setIsScrapingAll(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <h1 className="text-2xl font-montserrat font-bold text-foreground">Scraping de Imobiliárias</h1>
          <p className="text-sm text-muted-foreground mt-1">Busque imóveis automaticamente em múltiplos sites</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Add New Source */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <h2 className="text-lg font-montserrat font-bold text-foreground">Adicionar Nova Fonte</h2>

          <div className="space-y-3">
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                Nome da Imobiliária
              </label>
              <Input
                value={newSourceName}
                onChange={(e) => setNewSourceName(e.target.value)}
                placeholder="Ex: Gaucha Imobiliária, Imóvel Certo"
                className="bg-muted/50 border-muted/50"
              />
            </div>

            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                URL do Site
              </label>
              <Input
                value={newSourceUrl}
                onChange={(e) => setNewSourceUrl(e.target.value)}
                placeholder="Ex: https://www.gauchaimobiliaria.com.br"
                className="bg-muted/50 border-muted/50"
              />
            </div>

            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                CSS Selector (opcional)
              </label>
              <Input
                value={newSourceSelector}
                onChange={(e) => setNewSourceSelector(e.target.value)}
                placeholder="Ex: .property-card, [data-property]"
                className="bg-muted/50 border-muted/50"
              />
              <p className="text-xs text-muted-foreground mt-1 font-roboto">
                Inspecione o site para encontrar o seletor CSS dos cards de imóvel
              </p>
            </div>

            <Button
              onClick={handleAddSource}
              disabled={isAdding || !newSourceName.trim() || !newSourceUrl.trim()}
              className="w-full bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold h-12 disabled:opacity-50"
            >
              {isAdding ? (
                <>
                  <Loader2 size={18} className="animate-spin mr-2" />
                  Adicionando...
                </>
              ) : (
                <>
                  <Plus size={18} className="mr-2" />
                  Adicionar Fonte
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Search Criteria */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-montserrat font-bold text-foreground">Critérios de Busca</h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => applyPreset('Popular')}
                className="text-xs bg-primary/10 border-primary/30 text-primary hover:bg-primary/20"
              >
                Casa Popular
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => applyPreset('Terreno')}
                className="text-xs bg-emerald-500/10 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20"
              >
                Terrenos
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">Cidade</label>
              <Input
                value={searchCriteria.city}
                onChange={(e) => setSearchCriteria({ ...searchCriteria, city: e.target.value })}
                placeholder="Ex: Nova Santa Rita"
                className="bg-muted/50 border-muted/50"
              />
            </div>
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">Tipo de Imóvel</label>
              <select
                value={searchCriteria.propertyType}
                onChange={(e) => setSearchCriteria({ ...searchCriteria, propertyType: e.target.value })}
                className="w-full bg-muted/50 border border-muted/50 rounded-lg px-3 py-2 text-foreground"
              >
                <option value="">Todos</option>
                <option value="casa">Casa</option>
                <option value="terreno">Terreno</option>
                <option value="apartamento">Apartamento</option>
                <option value="sítio">Sítio</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">Preço Mínimo</label>
              <Input
                type="number"
                value={searchCriteria.minPrice}
                onChange={(e) => setSearchCriteria({ ...searchCriteria, minPrice: parseInt(e.target.value) || 0 })}
                placeholder="Ex: 100000"
                className="bg-muted/50 border-muted/50"
              />
            </div>
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">Preço Máximo</label>
              <Input
                type="number"
                value={searchCriteria.maxPrice}
                onChange={(e) => setSearchCriteria({ ...searchCriteria, maxPrice: parseInt(e.target.value) || 0 })}
                placeholder="Ex: 500000"
                className="bg-muted/50 border-muted/50"
              />
            </div>
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">Dormitórios</label>
              <Input
                type="number"
                value={searchCriteria.bedrooms}
                onChange={(e) => setSearchCriteria({ ...searchCriteria, bedrooms: parseInt(e.target.value) || 0 })}
                placeholder="Ex: 3"
                className="bg-muted/50 border-muted/50"
              />
            </div>
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">Banheiros</label>
              <Input
                type="number"
                value={searchCriteria.bathrooms}
                onChange={(e) => setSearchCriteria({ ...searchCriteria, bathrooms: parseInt(e.target.value) || 0 })}
                placeholder="Ex: 2"
                className="bg-muted/50 border-muted/50"
              />
            </div>
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">Área Mínima (m²)</label>
              <Input
                type="number"
                value={searchCriteria.minArea}
                onChange={(e) => setSearchCriteria({ ...searchCriteria, minArea: parseInt(e.target.value) || 0 })}
                placeholder="Ex: 100"
                className="bg-muted/50 border-muted/50"
              />
            </div>
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">Área Máxima (m²)</label>
              <Input
                type="number"
                value={searchCriteria.maxArea}
                onChange={(e) => setSearchCriteria({ ...searchCriteria, maxArea: parseInt(e.target.value) || 0 })}
                placeholder="Ex: 500"
                className="bg-muted/50 border-muted/50"
              />
            </div>
          </div>
        </div>

        {/* Execute All Button */}
        {sources.data && sources.data.length > 0 && (
          <div className="rounded-xl backdrop-blur-md bg-gradient-to-r from-primary/20 to-emerald-600/20 border border-primary/50 p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-montserrat font-bold text-foreground">Executar Scraping</h2>
                <p className="text-sm text-muted-foreground font-roboto mt-1">
                  Pesquise em todos os {sources.data.length} sites cadastrados simultaneamente
                </p>
              </div>
              <Button
                onClick={handleScrapeAll}
                disabled={isScrapingAll}
                className="bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold h-12 px-6 whitespace-nowrap"
              >
                {isScrapingAll ? (
                  <>
                    <Loader2 size={18} className="animate-spin mr-2" />
                    Buscando...
                  </>
                ) : (
                  <>
                    <Play size={18} className="mr-2" />
                    Executar Agora
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Existing Sources */}
        {sources.data && sources.data.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-montserrat font-bold text-foreground">
              Fontes Cadastradas ({sources.data.length})
            </h2>
            <div className="space-y-2">
              {sources.data.map((source) => (
                <div
                  key={source.id}
                  className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 hover:border-primary/50 transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-montserrat font-bold text-foreground">{source.name}</h3>
                      <p className="text-xs text-muted-foreground font-roboto mt-1 break-all">{source.url}</p>
                      {source.selector && (
                        <p className="text-xs text-muted-foreground font-roboto mt-1">
                          Selector: <code className="bg-muted/50 px-2 py-1 rounded">{source.selector}</code>
                        </p>
                      )}
                    </div>
                    <div className="text-right text-xs">
                      {source.lastScraped ? (
                        <div className="flex items-center gap-1 text-green-500 mb-2">
                          <CheckCircle size={14} />
                          <span className="font-roboto">
                            {new Date(source.lastScraped).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      ) : (
                        <p className="text-muted-foreground font-roboto mb-2">Nunca executado</p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleDeleteSource(source.id)}
                      variant="outline"
                      size="sm"
                      className="border-destructive/50 hover:bg-destructive/10 text-destructive font-roboto font-medium"
                    >
                      <Trash2 size={16} className="mr-2" />
                      Remover
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {sources.data && sources.data.length === 0 && (
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-12 text-center space-y-4">
            <AlertCircle size={48} className="mx-auto text-muted-foreground" />
            <div>
              <h3 className="font-montserrat font-bold text-foreground mb-2">Nenhuma fonte cadastrada</h3>
              <p className="text-sm text-muted-foreground font-roboto">
                Adicione um site de imobiliária acima para começar a buscar imóveis
              </p>
            </div>
          </div>
        )}

        {/* CSS Selector Guide */}
        <div className="rounded-xl backdrop-blur-md bg-accent/10 border border-accent/30 p-6 space-y-4">
          <p className="text-sm font-montserrat font-bold text-accent">🔍 Como Encontrar o CSS Selector</p>
          <div className="space-y-3 text-xs text-foreground/80 font-roboto">
            <div>
              <p className="font-bold text-foreground mb-1">Passo 1: Abra o site da imobiliária</p>
              <p>Acesse o site (ex: www.gauchaimobiliaria.com.br) e navegue até a página de listagem de imóveis</p>
            </div>
            <div>
              <p className="font-bold text-foreground mb-1">Passo 2: Inspecione o elemento</p>
              <p>Clique com botão direito em um card de imóvel e selecione "Inspecionar" ou "Inspect Element"</p>
            </div>
            <div>
              <p className="font-bold text-foreground mb-1">Passo 3: Encontre o seletor</p>
              <p>No DevTools, procure pela classe ou ID que envolve o card. Exemplos comuns:</p>
              <ul className="list-disc list-inside mt-1 ml-2 space-y-1">
                <li><code className="bg-muted/50 px-1 rounded">.property-card</code> - Classe genérica</li>
                <li><code className="bg-muted/50 px-1 rounded">.imovel</code> - Imóvel em português</li>
                <li><code className="bg-muted/50 px-1 rounded">[data-property]</code> - Atributo data</li>
                <li><code className="bg-muted/50 px-1 rounded">article.listing</code> - Tag + classe</li>
                <li><code className="bg-muted/50 px-1 rounded">#property-item</code> - ID do elemento</li>
              </ul>
            </div>
            <div>
              <p className="font-bold text-foreground mb-1">Passo 4: Cole no campo CSS Selector</p>
              <p>Cole o seletor encontrado no campo "CSS Selector (opcional)" ao adicionar uma nova fonte</p>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="rounded-xl backdrop-blur-md bg-primary/10 border border-primary/30 p-4 space-y-2">
          <p className="text-sm font-montserrat font-bold text-primary">ℹ️ Como usar</p>
          <ul className="text-xs text-foreground/80 font-roboto space-y-1 list-disc list-inside">
            <li>Adicione os sites das imobiliárias com seus respectivos CSS selectors</li>
            <li>Configure os critérios de busca (cidade, preço, tipo de imóvel, etc)</li>
            <li>Clique em "Executar Agora" para pesquisar em todos os sites simultaneamente</li>
            <li>Os imóveis encontrados serão salvos na aba "Imóveis Scraping"</li>
            <li>Você pode selecionar e salvar os imóveis de interesse como cadastrados</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
