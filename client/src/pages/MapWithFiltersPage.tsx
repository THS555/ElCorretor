import { useState } from 'react';
import { MapPin, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/**
 * Mapa com Filtros Avançados
 * Dark Mode Luxuoso
 */

export default function MapWithFiltersPage() {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    minSize: '',
    maxSize: '',
    neighborhood: '',
    acceptsFinancing: false,
    propertyType: 'all',
  });

  const propertyColors = {
    casa: '#10b981',
    terreno: '#f59e0b',
    apartamento: '#3b82f6',
    comercial: '#8b5cf6',
  };

  // Mock properties
  const properties = [
    {
      id: '1',
      title: 'Casa Moderna',
      price: 450000,
      area: 180,
      neighborhood: 'Floresta dos Ipês',
      type: 'casa' as const,
      lat: -29.8234,
      lng: -51.3456,
      acceptsFinancing: true,
      color: '#10b981',
    },
    {
      id: '2',
      title: 'Terreno',
      price: 150000,
      area: 500,
      neighborhood: 'Centro',
      type: 'terreno' as const,
      lat: -29.8100,
      lng: -51.3500,
      acceptsFinancing: true,
      color: '#f59e0b',
    },
    {
      id: '3',
      title: 'Apartamento',
      price: 320000,
      area: 75,
      neighborhood: 'Berta Círio',
      type: 'apartamento' as const,
      lat: -29.8300,
      lng: -51.3400,
      acceptsFinancing: false,
      color: '#3b82f6',
    },
  ];

  const filteredProperties = properties.filter((prop) => {
    if (filters.minPrice && prop.price < parseInt(filters.minPrice)) return false;
    if (filters.maxPrice && prop.price > parseInt(filters.maxPrice)) return false;
    if (filters.minSize && prop.area < parseInt(filters.minSize)) return false;
    if (filters.maxSize && prop.area > parseInt(filters.maxSize)) return false;
    if (filters.neighborhood && !prop.neighborhood.toLowerCase().includes(filters.neighborhood.toLowerCase())) return false;
    if (filters.acceptsFinancing && !prop.acceptsFinancing) return false;
    if (filters.propertyType !== 'all' && prop.type !== filters.propertyType) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-montserrat font-bold text-foreground">Mapa de Imóveis</h1>
            <p className="text-sm text-muted-foreground mt-1">{filteredProperties.length} imóvel(is) encontrado(s)</p>
          </div>
          <Button
            onClick={() => setShowFilters(!showFilters)}
            className="bg-primary hover:bg-primary/90 text-white font-montserrat font-bold"
          >
            <Filter size={18} className="mr-2" />
            Filtros
          </Button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="sticky top-20 z-30 backdrop-blur-md bg-card/80 border-b border-border">
          <div className="container py-6 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-montserrat font-bold text-foreground">Filtros Avançados</h2>
              <button
                onClick={() => setShowFilters(false)}
                className="p-2 hover:bg-muted/20 rounded-lg transition-colors"
              >
                <X size={20} className="text-foreground" />
              </button>
            </div>

            {/* Filters Grid */}
            <div className="grid grid-cols-2 gap-3">
              {/* Preço */}
              <div>
                <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                  Preço Mín (R$)
                </label>
                <Input
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  placeholder="100000"
                  type="number"
                  className="bg-muted/50 border-muted/50"
                />
              </div>
              <div>
                <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                  Preço Máx (R$)
                </label>
                <Input
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  placeholder="500000"
                  type="number"
                  className="bg-muted/50 border-muted/50"
                />
              </div>

              {/* Tamanho */}
              <div>
                <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                  Tamanho Mín (m²)
                </label>
                <Input
                  value={filters.minSize}
                  onChange={(e) => setFilters({ ...filters, minSize: e.target.value })}
                  placeholder="50"
                  type="number"
                  className="bg-muted/50 border-muted/50"
                />
              </div>
              <div>
                <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                  Tamanho Máx (m²)
                </label>
                <Input
                  value={filters.maxSize}
                  onChange={(e) => setFilters({ ...filters, maxSize: e.target.value })}
                  placeholder="500"
                  type="number"
                  className="bg-muted/50 border-muted/50"
                />
              </div>

              {/* Bairro */}
              <div className="col-span-2">
                <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                  Bairro
                </label>
                <Input
                  value={filters.neighborhood}
                  onChange={(e) => setFilters({ ...filters, neighborhood: e.target.value })}
                  placeholder="Ex: Floresta dos Ipês"
                  className="bg-muted/50 border-muted/50"
                />
              </div>

              {/* Tipo */}
              <div className="col-span-2">
                <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                  Tipo de Imóvel
                </label>
                <select
                  value={filters.propertyType}
                  onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}
                  className="w-full bg-muted/50 border border-muted/50 rounded-lg px-3 py-2 text-foreground font-roboto text-sm"
                >
                  <option value="all">Todos</option>
                  <option value="casa">Casa</option>
                  <option value="apartamento">Apartamento</option>
                  <option value="terreno">Terreno</option>
                  <option value="sítio">Sítio</option>
                </select>
              </div>

              {/* Financiamento */}
              <div className="col-span-2 flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={filters.acceptsFinancing}
                  onChange={(e) => setFilters({ ...filters, acceptsFinancing: e.target.checked })}
                  className="w-4 h-4 rounded border-muted/50 cursor-pointer"
                />
                <label className="text-sm font-roboto text-foreground cursor-pointer">
                  Apenas imóveis que aceitam financiamento
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t border-white/10">
              <Button
                onClick={() => {
                  setFilters({
                    minPrice: '',
                    maxPrice: '',
                    minSize: '',
                    maxSize: '',
                    neighborhood: '',
                    acceptsFinancing: false,
                    propertyType: 'all',
                  });
                }}
                variant="outline"
                className="flex-1 border-muted/50 hover:bg-muted/10 text-foreground font-roboto font-medium"
              >
                Limpar Filtros
              </Button>
              <Button
                onClick={() => setShowFilters(false)}
                className="flex-1 bg-gradient-to-r from-primary to-emerald-600 text-white font-montserrat font-bold"
              >
                Aplicar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="container py-6 space-y-4">
        {/* Map Legend */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 space-y-2">
          <h3 className="font-montserrat font-bold text-foreground text-sm">Legenda de Cores</h3>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: '#10b981' }}></div>
              <span className="text-xs text-foreground font-roboto">Casa</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: '#f59e0b' }}></div>
              <span className="text-xs text-foreground font-roboto">Terreno</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: '#3b82f6' }}></div>
              <span className="text-xs text-foreground font-roboto">Apartamento</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: '#8b5cf6' }}></div>
              <span className="text-xs text-foreground font-roboto">Comercial</span>
            </div>
          </div>
        </div>

        {/* Map Placeholder */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 h-64 flex items-center justify-center">
          <div className="text-center">
            <MapPin size={48} className="text-primary mx-auto mb-3" />
            <p className="text-muted-foreground font-roboto">Mapa interativo com {filteredProperties.length} imóvel(is)</p>
            <p className="text-xs text-muted-foreground mt-2">Cores: Verde=Casa | Laranja=Terreno | Azul=Apartamento</p>
          </div>
        </div>

        {/* Properties List */}
        <div className="space-y-3">
          <h2 className="font-montserrat font-bold text-foreground">Imóveis Encontrados</h2>
          {filteredProperties.length === 0 ? (
            <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 text-center">
              <p className="text-muted-foreground font-roboto">Nenhum imóvel encontrado com esses filtros</p>
            </div>
          ) : (
            filteredProperties.map((property) => (
              <div
                key={property.id}
                className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 hover:border-primary/50 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-montserrat font-bold text-foreground">{property.title}</h3>
                    <p className="text-xs text-muted-foreground font-roboto mt-1">{property.neighborhood}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-montserrat font-bold text-primary">
                      R$ {property.price.toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3 text-xs text-foreground/70 font-roboto">
                  <div>
                    <strong>Área:</strong> {property.area} m²
                  </div>
                  <div>
                    <strong>Tipo:</strong>
                    <span
                      className="inline-block ml-2 px-2 py-1 rounded text-white text-xs font-bold"
                      style={{ backgroundColor: property.color }}
                    >
                      {property.type.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <strong>Financiamento:</strong> {property.acceptsFinancing ? '✅ Sim' : '❌ Não'}
                  </div>
                  <div>
                    <strong>Coordenadas:</strong> {property.lat}, {property.lng}
                  </div>
                </div>

                <Button
                  className="w-full bg-gradient-to-r from-primary to-emerald-600 text-white font-montserrat font-bold"
                >
                  Ver Detalhes
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
