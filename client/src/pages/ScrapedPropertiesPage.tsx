import { useState } from 'react';
import { MapPin, DollarSign, Home, Trash2, Save, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';
import { useLocation } from 'wouter';

/**
 * Página de Imóveis Scraping
 * - Exibe imóveis encontrados por scraping
 * - Permite seleção para salvar como imóvel cadastrado
 * - Mantém separado de imóveis cadastrados e importados do Kenlo
 */

export default function ScrapedPropertiesPage() {
  const [, navigate] = useLocation();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('');
  const [filterMinPrice, setFilterMinPrice] = useState(0);
  const [filterMaxPrice, setFilterMaxPrice] = useState(0);

  const scrapedProperties = trpc.property.listScraped.useQuery({});
  const saveProperty = trpc.property.saveFromScraping.useMutation();

  const handleSelectAll = () => {
    if (selectedIds.length === filteredProperties.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredProperties.map((p) => p.id));
    }
  };

  const handleToggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSaveSelected = async () => {
    for (const id of selectedIds) {
      try {
        await saveProperty.mutateAsync({ scrapedPropertyId: id });
      } catch (error) {
        console.error('Erro ao salvar imóvel:', error);
      }
    }
    setSelectedIds([]);
    await scrapedProperties.refetch();
  };

  const handleDeleteScraped = async (id: number) => {
    try {
      // TODO: Implementar delete de imóvel scraping
      // await trpc.property.deleteScraped.mutate({ id });
      await scrapedProperties.refetch();
    } catch (error) {
      console.error('Erro ao deletar imóvel scraping:', error);
    }
  };

  const filteredProperties = (scrapedProperties.data || []).filter((prop) => {
    const matchesSearch =
      prop.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prop.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prop.city.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = !filterType || prop.type === filterType;
    const matchesPrice =
      (!filterMinPrice || (prop.price || 0) >= filterMinPrice) &&
      (!filterMaxPrice || (prop.price || 0) <= filterMaxPrice);

    return matchesSearch && matchesType && matchesPrice;
  });

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <h1 className="text-2xl font-montserrat font-bold text-foreground">Imóveis Scraping</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Imóveis encontrados por scraping - selecione para salvar como cadastrados
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Filters */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-roboto font-medium text-foreground">Buscar</label>
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Título, endereço ou cidade"
                className="bg-muted/50 border-muted/50 mt-2"
              />
            </div>
            <div>
              <label className="text-sm font-roboto font-medium text-foreground">Tipo</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full bg-muted/50 border border-muted/50 rounded-lg p-2 text-foreground text-sm mt-2"
              >
                <option value="">Todos os tipos</option>
                <option value="casa">Casa</option>
                <option value="terreno">Terreno</option>
                <option value="apartamento">Apartamento</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-roboto font-medium text-foreground">Preço Mínimo</label>
              <Input
                type="number"
                value={filterMinPrice}
                onChange={(e) => setFilterMinPrice(parseFloat(e.target.value) || 0)}
                placeholder="0"
                className="bg-muted/50 border-muted/50 mt-2"
              />
            </div>
            <div>
              <label className="text-sm font-roboto font-medium text-foreground">Preço Máximo</label>
              <Input
                type="number"
                value={filterMaxPrice}
                onChange={(e) => setFilterMaxPrice(parseFloat(e.target.value) || 0)}
                placeholder="0"
                className="bg-muted/50 border-muted/50 mt-2"
              />
            </div>
          </div>
        </div>

        {/* Selection Bar */}
        {scrapedProperties.data && scrapedProperties.data.length > 0 && (
          <div className="rounded-xl backdrop-blur-md bg-primary/10 border border-primary/30 p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedIds.length === filteredProperties.length && filteredProperties.length > 0}
                  onChange={handleSelectAll}
                  className="rounded"
                />
                <span className="text-sm font-roboto">
                  {selectedIds.length > 0
                    ? `${selectedIds.length} selecionado(s)`
                    : 'Selecionar tudo'}
                </span>
              </label>
            </div>
            {selectedIds.length > 0 && (
              <Button
                onClick={handleSaveSelected}
                disabled={saveProperty.isPending}
                className="bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold"
              >
                <Save size={18} className="mr-2" />
                Salvar {selectedIds.length} Imóvel(is)
              </Button>
            )}
          </div>
        )}

        {/* Properties List */}
        {scrapedProperties.isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Carregando imóveis...</p>
          </div>
        ) : filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {filteredProperties.map((property) => (
              <div
                key={property.id}
                className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 hover:border-primary/50 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(property.id)}
                    onChange={() => handleToggleSelect(property.id)}
                    className="mt-1 rounded cursor-pointer"
                  />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-montserrat font-bold text-foreground text-lg">{property.title}</h3>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <MapPin size={16} />
                          {property.address}, {property.city}
                        </div>
                      </div>
                      {property.price && (
                        <div className="text-right">
                          <div className="flex items-center gap-1 text-primary font-bold">
                            <DollarSign size={16} />
                            <span>
                              R$ {(property.price / 1000).toFixed(0)}k
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3 text-xs">
                      <div className="bg-primary/10 border border-primary/20 rounded p-2">
                        <p className="text-muted-foreground">Tipo</p>
                        <p className="font-roboto font-medium text-foreground">{property.type}</p>
                      </div>
                      {property.neighborhood && (
                        <div className="bg-accent/10 border border-accent/20 rounded p-2">
                          <p className="text-muted-foreground">Bairro</p>
                          <p className="font-roboto font-medium text-foreground truncate">{property.neighborhood}</p>
                        </div>
                      )}
                      {property.bedrooms && (
                        <div className="bg-primary/10 border border-primary/20 rounded p-2">
                          <p className="text-muted-foreground">Quartos</p>
                          <p className="font-roboto font-medium text-foreground">{property.bedrooms}</p>
                        </div>
                      )}
                      {property.bathrooms && (
                        <div className="bg-primary/10 border border-primary/20 rounded p-2">
                          <p className="text-muted-foreground">Banheiros</p>
                          <p className="font-roboto font-medium text-foreground">{property.bathrooms}</p>
                        </div>
                      )}
                      {property.area && (
                        <div className="bg-primary/10 border border-primary/20 rounded p-2">
                          <p className="text-muted-foreground">Area</p>
                          <p className="font-roboto font-medium text-foreground">{property.area} m²</p>
                        </div>
                      )}
                    </div>

                    {/* Source */}
                    {property.sourceUrl && (
                      <a
                        href={property.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-accent hover:underline flex items-center gap-1"
                      >
                        <Eye size={14} />
                        Ver original
                      </a>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleDeleteScraped(property.id)}
                      variant="outline"
                      size="sm"
                      className="border-red-500/50 hover:bg-red-500/10 text-red-500"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-12 text-center space-y-4">
            <Home size={48} className="mx-auto text-muted-foreground" />
            <div>
              <h3 className="font-montserrat font-bold text-foreground mb-2">Nenhum imóvel encontrado</h3>
              <p className="text-sm text-muted-foreground font-roboto">
                Execute uma busca de scraping para encontrar imóveis
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
