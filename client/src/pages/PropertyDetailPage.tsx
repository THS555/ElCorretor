import { useState } from 'react';
import { ArrowLeft, MapPin, Bed, Bath, Ruler, Share2, Heart, Phone, Mail, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PhotoGallery } from '@/components/PhotoGallery';
import { useLocation } from 'wouter';

/**
 * Design: Dark Mode Luxuoso
 * - Imagem grande do imóvel
 * - Informações detalhadas
 * - Botões de ação (compartilhar, favoritar, contato)
 */

interface PropertyDetail {
  id: string;
  title: string;
  type: string;
  price: number;
  location: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  description: string;
  features: string[];
  images: string[];
  agent: {
    name: string;
    phone: string;
    email: string;
  };
}

const mockProperty: PropertyDetail = {
  id: '1',
  title: 'Casa Moderna em Condomínio Fechado',
  type: 'Casa',
  price: 450000,
  location: 'Floresta dos Ipês - Nova Santa Rita',
  address: 'Rua das Flores, 123 - Floresta dos Ipês',
  bedrooms: 3,
  bathrooms: 2,
  area: 180,
  description:
    'Excelente casa moderna em condomínio fechado com segurança 24h. Possui 3 quartos sendo 1 suíte, 2 banheiros, cozinha planejada, sala ampla com pé direito alto, garagem para 2 carros e área de lazer com piscina.',
  features: [
    'Piscina',
    'Churrasqueira',
    'Garagem para 2 carros',
    'Cozinha planejada',
    'Suíte master',
    'Varanda gourmet',
    'Ar condicionado',
    'Portão eletrônico',
  ],
  images: [
    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
    'https://images.unsplash.com/photo-1570129477492-45a003537e1f?w=800',
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
  ],
  agent: {
    name: 'João Silva',
    phone: '(51) 99999-1234',
    email: 'joao@gauchaimobiliaria.com.br',
  },
};

export default function PropertyDetailPage() {
  const [, navigate] = useLocation();
  const [isFavorited, setIsFavorited] = useState(false);

  const property = mockProperty;

  const handleBack = () => {
    window.history.back();
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header with Back Button */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <button
            onClick={handleBack}
            className="p-2 rounded-lg bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-montserrat font-bold text-foreground flex-1 ml-4">Detalhes do Imóvel</h1>
          <button
            onClick={() => setIsFavorited(!isFavorited)}
            className={`p-2 rounded-lg transition-colors ${isFavorited
              ? 'bg-accent/20 border border-accent/30 text-accent'
              : 'bg-muted/20 border border-muted/30 text-muted-foreground hover:text-accent'
              }`}
          >
            <Heart size={20} fill={isFavorited ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Photo Gallery */}
        <PhotoGallery images={property.images} title={property.title} />

        {/* Price and Title */}
        <div className="space-y-2">
          <p className="text-accent font-montserrat font-bold text-2xl">R$ {(property.price / 1000).toFixed(0)}k</p>
          <h2 className="text-2xl font-montserrat font-bold text-foreground">{property.title}</h2>
          <div className="flex items-center gap-1 text-muted-foreground">
            <MapPin size={16} />
            <span className="text-sm">{property.location}</span>
          </div>
        </div>

        {/* Key Features */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 text-center space-y-2">
            <Bed className="mx-auto text-primary" size={24} />
            <p className="font-montserrat font-bold text-foreground text-lg">{property.bedrooms}</p>
            <p className="text-xs text-muted-foreground">Quartos</p>
          </div>
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 text-center space-y-2">
            <Bath className="mx-auto text-primary" size={24} />
            <p className="font-montserrat font-bold text-foreground text-lg">{property.bathrooms}</p>
            <p className="text-xs text-muted-foreground">Banheiros</p>
          </div>
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 text-center space-y-2">
            <Ruler className="mx-auto text-primary" size={24} />
            <p className="font-montserrat font-bold text-foreground text-lg">{property.area}m²</p>
            <p className="text-xs text-muted-foreground">Área</p>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-3">
          <h3 className="font-montserrat font-bold text-foreground">Descrição</h3>
          <p className="text-sm text-muted-foreground leading-relaxed font-roboto">{property.description}</p>
        </div>

        {/* Features */}
        <div className="space-y-3">
          <h3 className="font-montserrat font-bold text-foreground">Características</h3>
          <div className="grid grid-cols-2 gap-2">
            {property.features.map((feature, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-primary/10 border border-primary/30 px-3 py-2 text-sm text-primary font-roboto font-medium"
              >
                ✓ {feature}
              </div>
            ))}
          </div>
        </div>

        {/* Agent Info */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 space-y-4">
          <h3 className="font-montserrat font-bold text-foreground">Agente Imobiliário</h3>
          <div className="space-y-3">
            <p className="font-roboto font-medium text-foreground">{property.agent.name}</p>
            <a
              href={`tel:${property.agent.phone}`}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <Phone size={16} />
              {property.agent.phone}
            </a>
            <a
              href={`mailto:${property.agent.email}`}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <Mail size={16} />
              {property.agent.email}
            </a>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 gap-3">
          <Button
            onClick={() => window.open(`https://wa.me/5551999991234?text=Olá, tenho interesse no imóvel: ${property.title}`)}
            className="bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold h-12 gap-2"
          >
            <MessageCircle size={18} />
            WhatsApp
          </Button>

          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={() => {
                const publicUrl = `${window.location.origin}/imovel/venda/${property.id}`;
                if (navigator.share) {
                  navigator.share({ title: property.title, text: `Veja este imóvel: ${property.title}`, url: publicUrl });
                } else {
                  navigator.clipboard.writeText(publicUrl);
                  alert("Link copiado para a área de transferência!");
                }
              }}
              className="bg-accent/20 border border-accent/30 text-accent font-montserrat font-bold h-12 gap-2"
            >
              <Share2 size={18} />
              Landing Page
            </Button>

            <Button
              onClick={() => navigator.share?.({ title: property.title, text: `Veja este imóvel: ${property.title}` })}
              variant="outline"
              className="border-primary/50 hover:bg-primary/10 text-primary font-montserrat font-bold h-12 gap-2"
            >
              <Share2 size={18} />
              Interno
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
