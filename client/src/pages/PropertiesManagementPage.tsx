import { useState } from 'react';
import { Plus, Edit2, Trash2, X, Save, Loader2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';

/**
 * Gestão de Imóveis - CRUD completo com financiamento e localização
 * Dark Mode Luxuoso
 */

export default function PropertiesManagementPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    type: 'casa',
    price: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
    neighborhood: '',
    city: 'Nova Santa Rita',
    state: 'RS',
    latitude: '',
    longitude: '',
    acceptsFinancing: false,
    description: '',
  });

  // Mock data
  const [properties, setProperties] = useState([
    {
      id: '1',
      title: 'Casa Moderna em Condomínio',
      type: 'casa',
      price: 450000,
      bedrooms: 3,
      bathrooms: 2,
      area: 180,
      neighborhood: 'Floresta dos Ipês',
      city: 'Nova Santa Rita',
      latitude: '-29.8234',
      longitude: '-51.3456',
      acceptsFinancing: true,
    },
    {
      id: '2',
      title: 'Terreno com Potencial',
      type: 'terreno',
      price: 150000,
      bedrooms: 0,
      bathrooms: 0,
      area: 500,
      neighborhood: 'Centro',
      city: 'Nova Santa Rita',
      latitude: '-29.8100',
      longitude: '-51.3500',
      acceptsFinancing: true,
    },
  ]);

  const handleAddProperty = () => {
    setEditingId(null);
    setFormData({
      title: '',
      type: 'casa',
      price: '',
      bedrooms: '',
      bathrooms: '',
      area: '',
      neighborhood: '',
      city: 'Nova Santa Rita',
      state: 'RS',
      latitude: '',
      longitude: '',
      acceptsFinancing: false,
      description: '',
    });
    setShowForm(true);
  };

  const handleEditProperty = (property: any) => {
    setEditingId(property.id);
    setFormData({
      title: property.title,
      type: property.type,
      price: property.price.toString(),
      bedrooms: property.bedrooms.toString(),
      bathrooms: property.bathrooms.toString(),
      area: property.area.toString(),
      neighborhood: property.neighborhood,
      city: property.city,
      state: 'RS',
      latitude: property.latitude,
      longitude: property.longitude,
      acceptsFinancing: property.acceptsFinancing,
      description: '',
    });
    setShowForm(true);
  };

  const handleDeleteProperty = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este imóvel?')) {
      setProperties(properties.filter((p) => p.id !== id));
    }
  };

  const handleSaveProperty = async () => {
    if (!formData.title || !formData.price || !formData.area) {
      alert('Preencha os campos obrigatórios');
      return;
    }

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (editingId) {
        setProperties(
          properties.map((p) =>
            p.id === editingId
              ? {
                  ...p,
                  title: formData.title,
                  type: formData.type,
                  price: parseInt(formData.price),
                  bedrooms: parseInt(formData.bedrooms) || 0,
                  bathrooms: parseInt(formData.bathrooms) || 0,
                  area: parseInt(formData.area),
                  neighborhood: formData.neighborhood,
                  city: formData.city,
                  latitude: formData.latitude,
                  longitude: formData.longitude,
                  acceptsFinancing: formData.acceptsFinancing,
                }
              : p
          )
        );
      } else {
        setProperties([
          ...properties,
          {
            id: Date.now().toString(),
            title: formData.title,
            type: formData.type,
            price: parseInt(formData.price),
            bedrooms: parseInt(formData.bedrooms) || 0,
            bathrooms: parseInt(formData.bathrooms) || 0,
            area: parseInt(formData.area),
            neighborhood: formData.neighborhood,
            city: formData.city,
            latitude: formData.latitude,
            longitude: formData.longitude,
            acceptsFinancing: formData.acceptsFinancing,
          },
        ]);
      }

      setShowForm(false);
      alert('✅ Imóvel salvo com sucesso!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-montserrat font-bold text-foreground">Gestão de Imóveis</h1>
            <p className="text-sm text-muted-foreground mt-1">Cadastre, edite e gerencie seus imóveis</p>
          </div>
          <Button
            onClick={handleAddProperty}
            className="bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold"
          >
            <Plus size={18} className="mr-2" />
            Novo Imóvel
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end">
            <div className="w-full bg-card border-t border-border rounded-t-2xl p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-montserrat font-bold text-foreground">
                  {editingId ? 'Editar Imóvel' : 'Novo Imóvel'}
                </h2>
                <button
                  onClick={() => setShowForm(false)}
                  className="p-2 hover:bg-muted/20 rounded-lg transition-colors"
                >
                  <X size={20} className="text-foreground" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Informações Básicas */}
                <div className="space-y-3">
                  <h3 className="font-montserrat font-bold text-foreground text-sm">Informações Básicas</h3>

                  <div>
                    <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                      Título *
                    </label>
                    <Input
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Ex: Casa Moderna em Condomínio"
                      className="bg-muted/50 border-muted/50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                        Tipo *
                      </label>
                      <select
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        className="w-full bg-muted/50 border border-muted/50 rounded-lg px-3 py-2 text-foreground font-roboto text-sm"
                      >
                        <option value="casa">Casa</option>
                        <option value="apartamento">Apartamento</option>
                        <option value="terreno">Terreno</option>
                        <option value="sítio">Sítio</option>
                        <option value="comercial">Comercial</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                        Preço (R$) *
                      </label>
                      <Input
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        placeholder="450000"
                        type="number"
                        className="bg-muted/50 border-muted/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                        Quartos
                      </label>
                      <Input
                        value={formData.bedrooms}
                        onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                        placeholder="3"
                        type="number"
                        className="bg-muted/50 border-muted/50"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                        Banheiros
                      </label>
                      <Input
                        value={formData.bathrooms}
                        onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                        placeholder="2"
                        type="number"
                        className="bg-muted/50 border-muted/50"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                        Área (m²) *
                      </label>
                      <Input
                        value={formData.area}
                        onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                        placeholder="180"
                        type="number"
                        className="bg-muted/50 border-muted/50"
                      />
                    </div>
                  </div>
                </div>

                {/* Localização */}
                <div className="space-y-3 border-t border-white/10 pt-4">
                  <h3 className="font-montserrat font-bold text-foreground text-sm">Localização</h3>

                  <div>
                    <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                      Bairro
                    </label>
                    <Input
                      value={formData.neighborhood}
                      onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
                      placeholder="Ex: Floresta dos Ipês"
                      className="bg-muted/50 border-muted/50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                        Latitude
                      </label>
                      <Input
                        value={formData.latitude}
                        onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                        placeholder="-29.8234"
                        className="bg-muted/50 border-muted/50"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                        Longitude
                      </label>
                      <Input
                        value={formData.longitude}
                        onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                        placeholder="-51.3456"
                        className="bg-muted/50 border-muted/50"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={() => setShowMapPicker(!showMapPicker)}
                    variant="outline"
                    className="w-full border-primary/50 hover:bg-primary/10 text-primary font-roboto font-medium"
                  >
                    <MapPin size={16} className="mr-2" />
                    Buscar no Mapa
                  </Button>
                </div>

                {/* Financiamento */}
                <div className="space-y-3 border-t border-white/10 pt-4">
                  <h3 className="font-montserrat font-bold text-foreground text-sm">Financiamento</h3>

                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formData.acceptsFinancing}
                      onChange={(e) => setFormData({ ...formData, acceptsFinancing: e.target.checked })}
                      className="w-4 h-4 rounded border-muted/50 cursor-pointer"
                    />
                    <label className="text-sm font-roboto text-foreground cursor-pointer">
                      Este imóvel aceita financiamento MCMV
                    </label>
                  </div>
                </div>

                {/* Botões */}
                <div className="flex gap-3 pt-4 border-t border-white/10">
                  <Button
                    onClick={() => setShowForm(false)}
                    variant="outline"
                    className="flex-1 border-muted/50 hover:bg-muted/10 text-foreground font-roboto font-medium"
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleSaveProperty}
                    disabled={isSubmitting}
                    className="flex-1 bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin mr-2" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save size={18} className="mr-2" />
                        Salvar
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Properties List */}
        <div className="space-y-2">
          {properties.length === 0 ? (
            <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-8 text-center">
              <p className="text-muted-foreground font-roboto">Nenhum imóvel cadastrado</p>
              <Button
                onClick={handleAddProperty}
                className="mt-4 bg-gradient-to-r from-primary to-emerald-600 text-white font-montserrat font-bold"
              >
                <Plus size={18} className="mr-2" />
                Adicionar Primeiro Imóvel
              </Button>
            </div>
          ) : (
            properties.map((property) => (
              <div
                key={property.id}
                className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 hover:border-primary/50 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-montserrat font-bold text-foreground">{property.title}</h3>
                    <p className="text-xs text-muted-foreground font-roboto mt-1">
                      {property.neighborhood} - {property.city}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-montserrat font-bold text-primary">
                      R$ {property.price.toLocaleString('pt-BR')}
                    </p>
                    <p className="text-xs text-muted-foreground font-roboto">
                      {property.type.charAt(0).toUpperCase() + property.type.slice(1)}
                    </p>
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-2 mb-3 text-xs text-foreground/70 font-roboto">
                  <div>
                    <strong>Área:</strong> {property.area} m²
                  </div>
                  <div>
                    <strong>Quartos:</strong> {property.bedrooms}
                  </div>
                  <div>
                    <strong>Banheiros:</strong> {property.bathrooms}
                  </div>
                  <div>
                    <strong>Financiamento:</strong> {property.acceptsFinancing ? '✅ Sim' : '❌ Não'}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleEditProperty(property)}
                    variant="outline"
                    size="sm"
                    className="flex-1 border-primary/50 hover:bg-primary/10 text-primary font-roboto font-medium"
                  >
                    <Edit2 size={14} className="mr-1" />
                    Editar
                  </Button>
                  <Button
                    onClick={() => handleDeleteProperty(property.id)}
                    variant="outline"
                    size="sm"
                    className="flex-1 border-red-500/50 hover:bg-red-500/10 text-red-400 font-roboto font-medium"
                  >
                    <Trash2 size={14} className="mr-1" />
                    Excluir
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
