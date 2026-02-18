import { useState } from 'react';
import { MapPin, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MapView } from '@/components/Map';
import { trpc } from '@/lib/trpc';

/**
 * Design: Dark Mode Luxuoso
 * - Mapa como elemento dominante
 * - Filtros flutuantes no topo
 * - Cards de imóvel ao clicar no mapa
 */

type PropertyType = 'casa' | 'terreno' | 'apartamento' | 'area' | 'sitio' | 'chacara';

const propertyTypes: { value: PropertyType; label: string; color: string }[] = [
  { value: 'casa', label: 'Casa', color: '#3B82F6' },
  { value: 'terreno', label: 'Terreno', color: '#F97316' },
  { value: 'apartamento', label: 'Apartamento', color: '#22C55E' },
  { value: 'area', label: 'Área', color: '#A855F7' },
  { value: 'sitio', label: 'Sítio', color: '#059669' },
  { value: 'chacara', label: 'Chácara', color: '#14B8A6' },
];

export default function MapPage() {
  const [selectedTypes, setSelectedTypes] = useState<PropertyType[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const [mapFilters, setMapFilters] = useState({
    minPrice: 0,
    maxPrice: 0,
    neighborhood: '',
    acceptsFinancing: false,
    minBedrooms: 0,
    minBathrooms: 0,
    minLandArea: 0,
    maxLandArea: 0,
    minBuiltArea: 0,
    maxBuiltArea: 0,
  });

  const toggleType = (type: PropertyType) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const clearFilters = () => {
    setSelectedTypes([]);
  };

  // Buscar dados reais do banco de dados
  const { data: properties = [] } = trpc.property.list.useQuery({});

  const mapProperties = properties
    .filter((p: any) => p.latitude && p.longitude)
    .map((p: any) => ({
      id: String(p.id),
      title: p.title,
      lat: parseFloat(p.latitude),
      lng: parseFloat(p.longitude),
      type: (p.type || 'casa').toLowerCase() as PropertyType,
      price: p.price || 0,
      property: p
    }));

  const filteredProperties = mapProperties.filter((p) => {
    const prop = properties.find((pr: any) => String(pr.id) === p.id);
    const matchesType = selectedTypes.length === 0 || selectedTypes.includes(p.type);
    const matchesPrice = (!mapFilters.minPrice || p.price >= mapFilters.minPrice) && (!mapFilters.maxPrice || p.price <= mapFilters.maxPrice);
    const matchesFinancing = !mapFilters.acceptsFinancing || prop?.acceptsFinancing;
    const matchesNeighborhood = !mapFilters.neighborhood || prop?.neighborhood?.toLowerCase().includes(mapFilters.neighborhood.toLowerCase());
    const matchesBedrooms = !mapFilters.minBedrooms || (prop?.bedrooms || 0) >= mapFilters.minBedrooms;
    const matchesLandArea = (!mapFilters.minLandArea || (prop?.landArea || 0) >= mapFilters.minLandArea) && (!mapFilters.maxLandArea || (prop?.landArea || 0) <= mapFilters.maxLandArea);
    const matchesBuiltArea = (!mapFilters.minBuiltArea || (prop?.area || 0) >= mapFilters.minBuiltArea) && (!mapFilters.maxBuiltArea || (prop?.area || 0) <= mapFilters.maxBuiltArea);
    return matchesType && matchesPrice && matchesFinancing && matchesNeighborhood && matchesBedrooms && matchesLandArea && matchesBuiltArea;
  });

  return (
    <div className="relative w-full h-screen bg-background">
      {/* Map Container */}
      <MapView
        initialCenter={mapProperties.length > 0 ? { lat: mapProperties[0].lat, lng: mapProperties[0].lng } : { lat: -29.8767, lng: -51.2720 }} // Default Nova Santa Rita
        onMapReady={(map) => {
          // Sync markers with filtered properties
          const markers: google.maps.marker.AdvancedMarkerElement[] = [];

          const updateMarkers = () => {
            // Remove old markers
            markers.forEach(m => m.map = null);
            markers.length = 0;

            filteredProperties.forEach(prop => {
              const typeConfig = propertyTypes.find(t => t.value === prop.type) || propertyTypes[0];

              // Custom Colored Pin
              const pinElement = document.createElement('div');
              pinElement.className = 'relative flex items-center justify-center p-2 rounded-full border-2 border-white shadow-xl transition-transform hover:scale-110 cursor-pointer';
              pinElement.style.backgroundColor = typeConfig.color;
              pinElement.style.width = '32px';
              pinElement.style.height = '32px';

              const pinInner = document.createElement('div');
              pinInner.className = 'w-2 h-2 rounded-full bg-white';
              pinElement.appendChild(pinInner);

              const marker = new google.maps.marker.AdvancedMarkerElement({
                map,
                position: { lat: prop.lat, lng: prop.lng },
                title: prop.title,
                content: pinElement,
              });

              marker.addListener('click', () => {
                setSelectedProperty(prop.property);
              });

              markers.push(marker);
            });
          };

          updateMarkers();
        }}
      />

      {/* Filter Button */}
      <button
        onClick={() => setShowFilters(!showFilters)}
        className="absolute top-4 left-4 z-20 p-3 rounded-lg bg-card/90 backdrop-blur-md border border-border hover:border-primary/50 transition-all duration-200 text-foreground hover:text-primary"
        title="Filtros"
      >
        <Filter size={20} />
      </button>

      {/* Filters Panel */}
      {showFilters && (
        <div className="absolute top-16 left-4 z-20 rounded-xl backdrop-blur-md bg-card/95 border border-border p-4 max-w-xs space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="font-montserrat font-bold text-foreground">Filtrar por Tipo</h3>
            <button
              onClick={() => setShowFilters(false)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Tipo */}
          <div className="space-y-2">
            <label className="text-xs font-roboto font-bold text-foreground">Tipo</label>
            <div className="grid grid-cols-2 gap-2">
              {propertyTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => toggleType(type.value)}
                  className={`px-3 py-2 rounded-lg text-sm font-roboto font-medium transition-all duration-200 ${selectedTypes.includes(type.value)
                    ? 'bg-primary text-white'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Preco */}
          <div className="space-y-2">
            <label className="text-xs font-roboto font-bold text-foreground">Preco</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={mapFilters.minPrice || ''}
                onChange={(e) => setMapFilters({ ...mapFilters, minPrice: parseInt(e.target.value) || 0 })}
                className="px-2 py-1 rounded bg-muted text-foreground text-xs"
              />
              <input
                type="number"
                placeholder="Max"
                value={mapFilters.maxPrice || ''}
                onChange={(e) => setMapFilters({ ...mapFilters, maxPrice: parseInt(e.target.value) || 0 })}
                className="px-2 py-1 rounded bg-muted text-foreground text-xs"
              />
            </div>
          </div>

          {/* Bairro */}
          <div className="space-y-2">
            <label className="text-xs font-roboto font-bold text-foreground">Bairro</label>
            <input
              type="text"
              placeholder="Digite o bairro"
              value={mapFilters.neighborhood}
              onChange={(e) => setMapFilters({ ...mapFilters, neighborhood: e.target.value })}
              className="w-full px-2 py-1 rounded bg-muted text-foreground text-xs"
            />
          </div>

          {/* Dormitorios */}
          <div className="space-y-2">
            <label className="text-xs font-roboto font-bold text-foreground">Dormitorios (min)</label>
            <input
              type="number"
              min="0"
              value={mapFilters.minBedrooms || ''}
              onChange={(e) => setMapFilters({ ...mapFilters, minBedrooms: parseInt(e.target.value) || 0 })}
              className="w-full px-2 py-1 rounded bg-muted text-foreground text-xs"
            />
          </div>

          {/* Terreno */}
          <div className="space-y-2">
            <label className="text-xs font-roboto font-bold text-foreground">Terreno (m2)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={mapFilters.minLandArea || ''}
                onChange={(e) => setMapFilters({ ...mapFilters, minLandArea: parseInt(e.target.value) || 0 })}
                className="px-2 py-1 rounded bg-muted text-foreground text-xs"
              />
              <input
                type="number"
                placeholder="Max"
                value={mapFilters.maxLandArea || ''}
                onChange={(e) => setMapFilters({ ...mapFilters, maxLandArea: parseInt(e.target.value) || 0 })}
                className="px-2 py-1 rounded bg-muted text-foreground text-xs"
              />
            </div>
          </div>

          {/* Casa */}
          <div className="space-y-2">
            <label className="text-xs font-roboto font-bold text-foreground">Casa (m2)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={mapFilters.minBuiltArea || ''}
                onChange={(e) => setMapFilters({ ...mapFilters, minBuiltArea: parseInt(e.target.value) || 0 })}
                className="px-2 py-1 rounded bg-muted text-foreground text-xs"
              />
              <input
                type="number"
                placeholder="Max"
                value={mapFilters.maxBuiltArea || ''}
                onChange={(e) => setMapFilters({ ...mapFilters, maxBuiltArea: parseInt(e.target.value) || 0 })}
                className="px-2 py-1 rounded bg-muted text-foreground text-xs"
              />
            </div>
          </div>

          {/* Financiamento */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={mapFilters.acceptsFinancing}
              onChange={(e) => setMapFilters({ ...mapFilters, acceptsFinancing: e.target.checked })}
              className="rounded accent-primary"
            />
            <span className="text-xs font-roboto text-foreground">Financiamento</span>
          </label>

          {(selectedTypes.length > 0 || Object.values(mapFilters).some((v) => v)) && (
            <Button
              onClick={() => {
                setSelectedTypes([]);
                setMapFilters({
                  minPrice: 0,
                  maxPrice: 0,
                  neighborhood: '',
                  acceptsFinancing: false,
                  minBedrooms: 0,
                  minBathrooms: 0,
                  minLandArea: 0,
                  maxLandArea: 0,
                  minBuiltArea: 0,
                  maxBuiltArea: 0,
                });
              }}
              variant="outline"
              size="sm"
              className="w-full border-muted/50 text-muted-foreground hover:bg-muted/10"
            >
              Limpar
            </Button>
          )}

          <div className="text-xs text-muted-foreground pt-2 border-t border-border">
            {filteredProperties.length} imóvel{filteredProperties.length !== 1 ? 'is' : ''} encontrado{filteredProperties.length !== 1 ? 's' : ''}
            {mapProperties.length === 0 && (
              <p className="mt-2 text-yellow-600">Nenhum imóvel com coordenadas cadastradas</p>
            )}
          </div>
        </div>
      )}

      {/* Property Info Card */}
      {selectedProperty && (
        <div className="absolute bottom-4 left-4 right-4 z-20 rounded-xl backdrop-blur-md bg-card/95 border border-border p-4 max-w-sm space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-montserrat font-bold text-foreground">{selectedProperty.title}</h4>
              <p className="text-sm text-muted-foreground mt-1">R$ {(selectedProperty.price / 1000).toFixed(0)}k</p>
            </div>
            <button
              onClick={() => setSelectedProperty(null)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={18} />
            </button>
          </div>
          <Button className="w-full bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold">
            Ver Detalhes
          </Button>
        </div>
      )}

      {/* Properties List (Bottom) */}
      <div className="absolute bottom-4 right-4 z-20 rounded-xl backdrop-blur-md bg-card/95 border border-border p-3 max-w-xs max-h-64 overflow-y-auto">
        <h4 className="font-montserrat font-bold text-foreground text-sm mb-3">Imóveis Próximos</h4>
        <div className="space-y-2">
          {filteredProperties.slice(0, 5).map((prop) => (
            <button
              key={prop.id}
              onClick={() => setSelectedProperty(prop)}
              className="w-full text-left p-2 rounded-lg bg-muted/50 hover:bg-primary/20 transition-colors duration-200 group"
            >
              <p className="text-xs font-montserrat font-bold text-foreground group-hover:text-primary transition-colors">
                {prop.title}
              </p>
              <p className="text-xs text-muted-foreground">R$ {(prop.price / 1000).toFixed(0)}k</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
