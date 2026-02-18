import { useState, useEffect } from 'react';
import { Building2, Plus, Search, MapPin, Bed, Bath, Ruler, Edit2, Trash2, Eye, ChevronLeft, Check, DollarSign, Filter, Camera } from 'lucide-react';
import { PremiumButton, PremiumButtonGrid } from '@/components/PremiumButton';
import { Input } from '@/components/ui/input';
import { useLocation } from 'wouter';
import { PropertySkeletonList } from '@/components/PropertySkeleton';
import { LandMeasurementCamera } from '@/components/LandMeasurementCamera';
import { trpc } from '@/lib/trpc';

/**
 * Design: Dark Mode Luxuoso Premium
 * - Listagem de imóveis com cards premium
 * - CRUD completo: Criar, Visualizar, Editar, Excluir
 * - Latitude/Longitude com picker de mapa
 * - Mapa padrão: Nova Santa Rita
 * - Integração tRPC com banco de dados
 */

// Coordenadas padrão: Nova Santa Rita - RS
const DEFAULT_LAT = -29.8545757;
const DEFAULT_LNG = -51.2751756;

export default function PropertiesPage() {
  const [, navigate] = useLocation();
  
  // tRPC queries
  const { data: properties = [], isLoading, refetch } = trpc.property.list.useQuery({});
  const createMutation = trpc.property.create.useMutation({ onSuccess: () => refetch() });
  const updateMutation = trpc.property.update.useMutation({ onSuccess: () => refetch() });
  const deleteMutation = trpc.property.delete.useMutation({ onSuccess: () => refetch() });

  // Local state
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState<number | null>(null);
  const [editingProperty, setEditingProperty] = useState<any | null>(null);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState(() => {
    const saved = localStorage.getItem('elcorretor_search_preferences');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return {
          minPrice: 0,
          maxPrice: 0,
          minArea: 0,
          maxArea: 0,
          type: '',
          neighborhood: '',
          acceptsFinancing: false,
        };
      }
    }
    return {
      minPrice: 0,
      maxPrice: 0,
      minArea: 0,
      maxArea: 0,
      type: '',
      neighborhood: '',
      acceptsFinancing: false,
    };
  });

  // Salvar preferências quando filtros mudam
  useEffect(() => {
    localStorage.setItem('elcorretor_search_preferences', JSON.stringify(filters));
  }, [filters]);

  const [formData, setFormData] = useState({
    title: '',
    type: 'casa',
    price: 0,
    address: '',
    city: 'Nova Santa Rita',
    neighborhood: '',
    latitude: DEFAULT_LAT,
    longitude: DEFAULT_LNG,
    bedrooms: 3,
    bathrooms: 2,
    area: 0,
    landArea: 0,
    acceptsFinancing: true,
    description: '',
    status: 'ativo',
  });

  // Aplicar filtros avançados
  const filteredPropertiesAdvanced = properties.filter((p: any) => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !filters.type || p.type === filters.type;
    const matchesPrice = (!filters.minPrice || p.price >= filters.minPrice) &&
      (!filters.maxPrice || p.price <= filters.maxPrice);
    const matchesArea = (!filters.minArea || p.area >= filters.minArea) &&
      (!filters.maxArea || p.area <= filters.maxArea);
    const matchesFinancing = !filters.acceptsFinancing || p.acceptsFinancing;
    const matchesNeighborhood = !filters.neighborhood || p.neighborhood?.toLowerCase().includes(filters.neighborhood.toLowerCase());
    return matchesSearch && matchesType && matchesPrice && matchesArea && matchesFinancing && matchesNeighborhood;
  });

  const filteredProperties = filteredPropertiesAdvanced;

  const handleSaveProperty = async () => {
    if (!formData.title || !formData.address || formData.area === 0) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      if (editingProperty) {
        await updateMutation.mutateAsync({
          id: editingProperty.id,
          ...formData,
        });
      } else {
        await createMutation.mutateAsync(formData);
      }
      resetForm();
    } catch (error) {
      console.error('Erro ao salvar imóvel:', error);
      alert('Erro ao salvar imóvel');
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingProperty(null);
    setFormData({
      title: '',
      type: 'casa',
      price: 0,
      address: '',
      city: 'Nova Santa Rita',
      neighborhood: '',
      latitude: DEFAULT_LAT,
      longitude: DEFAULT_LNG,
      bedrooms: 3,
      bathrooms: 2,
      area: 0,
      landArea: 0,
      acceptsFinancing: true,
      description: '',
      status: 'ativo',
    });
  };

  const handleEditProperty = (property: any) => {
    setEditingProperty(property);
    setFormData({
      title: property.title,
      type: property.type,
      price: property.price || 0,
      address: property.address,
      city: property.city,
      neighborhood: property.neighborhood || '',
      latitude: property.latitude,
      longitude: property.longitude,
      bedrooms: property.bedrooms || 0,
      bathrooms: property.bathrooms || 0,
      area: property.area || 0,
      landArea: property.landArea || 0,
      acceptsFinancing: property.acceptsFinancing,
      description: property.description || '',
      status: property.status,
    });
    setShowForm(true);
  };

  const handleDeleteProperty = async (id: number) => {
    if (confirm('Tem certeza que deseja excluir este imóvel?')) {
      try {
        await deleteMutation.mutateAsync({ id });
      } catch (error) {
        console.error('Erro ao deletar imóvel:', error);
        alert('Erro ao deletar imóvel');
      }
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };



  // Visualização de detalhes
  if (showDetails) {
    const property = properties.find((p: any) => p.id === showDetails);
    if (!property) return null;

    return (
      <div className="min-h-screen bg-background pb-24">
        <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
          <div className="container py-4 flex items-center justify-between">
            <button
              onClick={() => setShowDetails(null)}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
            <h1 className="text-xl font-bold flex-1 text-center">Detalhes do Imóvel</h1>
            <div className="w-10" />
          </div>
        </div>

        <div className="container py-6 space-y-6">
          {/* Informações principais */}
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h2 className="text-2xl font-bold text-foreground">{property.title}</h2>
            <p className="text-muted-foreground">{property.address}, {property.city}</p>
            <p className="text-3xl font-bold text-primary">{formatCurrency(property.price || 0)}</p>
          </div>

          {/* Características */}
          <div className="grid grid-cols-2 gap-4">
            {(property.bedrooms ?? 0) > 0 && (
              <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
                <Bed size={24} className="text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Quartos</p>
                  <p className="text-lg font-bold">{property.bedrooms}</p>
                </div>
              </div>
            )}
            {(property.bathrooms ?? 0) > 0 && (
              <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
                <Bath size={24} className="text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Banheiros</p>
                  <p className="text-lg font-bold">{property.bathrooms}</p>
                </div>
              </div>
            )}
            <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
              <Ruler size={24} className="text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Área</p>
                <p className="text-lg font-bold">{property.area} m²</p>
              </div>
            </div>
            <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
              <DollarSign size={24} className="text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Financiamento</p>
                <p className="text-lg font-bold">{property.acceptsFinancing ? 'Sim' : 'Não'}</p>
              </div>
            </div>
          </div>

          {/* Descrição */}
          {property.description && (
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="font-bold mb-2">Descrição</h3>
              <p className="text-muted-foreground">{property.description}</p>
            </div>
          )}

          {/* Ações */}
          <div className="grid grid-cols-2 gap-3">
            <PremiumButton
              onClick={() => {
                handleEditProperty(property);
                setShowDetails(null);
              }}
              icon={Edit2}
            >
              Editar
            </PremiumButton>
            <PremiumButton
              onClick={() => {
                handleDeleteProperty(property.id);
                setShowDetails(null);
              }}
              icon={Trash2}
            >
              Excluir
            </PremiumButton>
          </div>
        </div>
      </div>
    );
  }

  // Formulário
  if (showForm) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
          <div className="container py-4 flex items-center justify-between">
            <button
              onClick={() => resetForm()}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
            <h1 className="text-xl font-bold flex-1 text-center">
              {editingProperty ? 'Editar Imóvel' : 'Novo Imóvel'}
            </h1>
            <div className="w-10" />
          </div>
        </div>

        <div className="container py-6 space-y-4">
          {/* Campos do formulário */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Título *</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ex: Casa Moderna em Condomínio"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Tipo *</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full bg-card border border-border rounded-lg px-4 py-2 text-foreground"
              >
                <option value="casa">Casa</option>
                <option value="apartamento">Apartamento</option>
                <option value="terreno">Terreno</option>
                <option value="sítio">Sítio</option>
                <option value="area">Área</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Endereço *</label>
              <Input
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Ex: Rua das Flores, 123"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Bairro</label>
              <Input
                value={formData.neighborhood}
                onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
                placeholder="Ex: Floresta dos Ipês"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Preço (R$)</label>
              <Input
                type="number"
                inputMode="numeric"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Área (m²) *</label>
              <Input
                type="number"
                inputMode="numeric"
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-2">Quartos</label>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Banheiros</label>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Latitude</label>
              <Input
                type="number"
                step="0.0001"
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) })}
                placeholder={DEFAULT_LAT.toString()}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Longitude</label>
              <Input
                type="number"
                step="0.0001"
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) })}
                placeholder={DEFAULT_LNG.toString()}
              />
            </div>

            <PremiumButton onClick={() => setShowMapPicker(true)} icon={MapPin}>
              Buscar no Mapa
            </PremiumButton>

            <div>
              <label className="block text-sm font-medium mb-2">Descrição</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descrição do imóvel..."
                className="w-full bg-card border border-border rounded-lg px-4 py-2 text-foreground min-h-24"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.acceptsFinancing}
                onChange={(e) => setFormData({ ...formData, acceptsFinancing: e.target.checked })}
                className="rounded"
              />
              <span className="text-sm">Aceita Financiamento</span>
            </label>
          </div>

          {/* Botões de ação */}
          <div className="grid grid-cols-2 gap-3 pt-4">
            <PremiumButton onClick={() => resetForm()}>
              Cancelar
            </PremiumButton>
            <PremiumButton onClick={handleSaveProperty} icon={Check}>
              {editingProperty ? 'Atualizar' : 'Criar'}
            </PremiumButton>
          </div>
        </div>

        {showMapPicker && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-card rounded-xl p-4 max-w-md w-full mx-4">
              <p className="text-sm text-muted-foreground mb-4">
                Funcionalidade de seleção no mapa em desenvolvimento
              </p>
              <button
                onClick={() => setShowMapPicker(false)}
                className="w-full bg-primary text-primary-foreground rounded-lg py-2"
              >
                Fechar
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Listagem
  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4 space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Building2 size={32} className="text-primary" />
              Imóveis
            </h1>
            <PremiumButton onClick={() => setShowForm(true)} icon={Plus}>
              Novo
            </PremiumButton>
          </div>

          {/* Busca e Filtros */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={20} className="absolute left-3 top-3 text-muted-foreground" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar imóvel..."
                  className="pl-10"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 rounded-lg bg-primary/20 border border-primary/50 text-primary hover:bg-primary/30 transition-colors flex items-center gap-2"
              >
                <Filter size={20} />
                Filtros
              </button>
            </div>

            {showFilters && (
              <div className="bg-card/50 border border-border rounded-lg p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Tipo</label>
                    <select
                      value={filters.type}
                      onChange={(e) => setFilters({...filters, type: e.target.value})}
                      className="w-full bg-background border border-border rounded-lg p-2 text-foreground mt-1"
                    >
                      <option value="">Todos</option>
                      <option value="casa">Casa</option>
                      <option value="apartamento">Apartamento</option>
                      <option value="terreno">Terreno</option>
                      <option value="sítio">Sítio</option>
                      <option value="comercial">Comercial</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Bairro</label>
                    <input
                      type="text"
                      value={filters.neighborhood}
                      onChange={(e) => setFilters({...filters, neighborhood: e.target.value})}
                      placeholder="Buscar por bairro..."
                      className="w-full bg-background border border-border rounded-lg p-2 text-foreground mt-1"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Financiamento</label>
                    <select
                      value={filters.acceptsFinancing ? 'sim' : 'todos'}
                      onChange={(e) => setFilters({...filters, acceptsFinancing: e.target.value === 'sim'})}
                      className="w-full bg-background border border-border rounded-lg p-2 text-foreground mt-1"
                    >
                      <option value="todos">Todos</option>
                      <option value="sim">Aceita Financiamento</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Preço Mínimo</label>
                    <input
                      type="number"
                      value={filters.minPrice}
                      onChange={(e) => setFilters({...filters, minPrice: parseFloat(e.target.value) || 0})}
                      placeholder="0"
                      className="w-full bg-background border border-border rounded-lg p-2 text-foreground mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Preço Máximo</label>
                    <input
                      type="number"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters({...filters, maxPrice: parseFloat(e.target.value) || 0})}
                      placeholder="0"
                      className="w-full bg-background border border-border rounded-lg p-2 text-foreground mt-1"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Área Mínima (m²)</label>
                    <input
                      type="number"
                      value={filters.minArea}
                      onChange={(e) => setFilters({...filters, minArea: parseFloat(e.target.value) || 0})}
                      placeholder="0"
                      className="w-full bg-background border border-border rounded-lg p-2 text-foreground mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Área Máxima (m²)</label>
                    <input
                      type="number"
                      value={filters.maxArea}
                      onChange={(e) => setFilters({...filters, maxArea: parseFloat(e.target.value) || 0})}
                      placeholder="0"
                      className="w-full bg-background border border-border rounded-lg p-2 text-foreground mt-1"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="container py-6">
        {isLoading ? (
          <PropertySkeletonList count={3} />
        ) : filteredProperties.length === 0 ? (
          <div className="text-center py-12">
            <Building2 size={48} className="mx-auto text-muted-foreground mb-4 opacity-50" />
            <p className="text-muted-foreground">Nenhum imóvel cadastrado</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredProperties.map((property: any) => (
              <div
                key={property.id}
                className="bg-card rounded-xl border border-border p-4 hover:border-primary/50 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-foreground">{property.title}</h3>
                    <div className="text-sm text-muted-foreground mt-1 space-y-1">
                      <p className="flex items-center gap-1">
                        <MapPin size={14} />
                        {property.address}, {property.city}
                      </p>
                      {property.neighborhood && (
                        <p className="text-xs text-accent font-roboto font-bold ml-5">
                          Bairro: {property.neighborhood}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-lg font-bold text-primary">
                    {formatCurrency(property.price || 0)}
                  </span>
                </div>

                {/* Características */}
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4 flex-wrap">
                  {property.bedrooms > 0 && (
                    <span className="flex items-center gap-1">
                      <Bed size={16} />
                      {property.bedrooms} quartos
                    </span>
                  )}
                  {property.bathrooms > 0 && (
                    <span className="flex items-center gap-1">
                      <Bath size={16} />
                      {property.bathrooms} banheiros
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Ruler size={16} />
                    {property.area} m²
                  </span>
                </div>

                {/* Ações */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowDetails(property.id)}
                    className="flex-1 bg-primary/10 text-primary rounded-lg py-2 hover:bg-primary/20 transition-colors flex items-center justify-center gap-2"
                  >
                    <Eye size={16} />
                    Ver
                  </button>
                  <button
                    onClick={() => handleEditProperty(property)}
                    className="flex-1 bg-primary/10 text-primary rounded-lg py-2 hover:bg-primary/20 transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit2 size={16} />
                    Editar
                  </button>
                  <button
                    onClick={() => handleDeleteProperty(property.id)}
                    className="flex-1 bg-destructive/10 text-destructive rounded-lg py-2 hover:bg-destructive/20 transition-colors flex items-center justify-center gap-2"
                  >
                    <Trash2 size={16} />
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
