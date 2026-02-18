import { MapPin, Bed, Bath, Ruler } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PropertyCardProps {
  id: string;
  title: string;
  type: 'casa' | 'terreno' | 'apartamento' | 'area' | 'sitio' | 'chacara';
  price?: number;
  location: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  image?: string;
  onClick?: () => void;
}

const typeColors = {
  casa: 'from-blue-500 to-blue-600',
  terreno: 'from-orange-500 to-orange-600',
  apartamento: 'from-green-500 to-green-600',
  area: 'from-purple-500 to-purple-600',
  sitio: 'from-emerald-600 to-emerald-700',
  chacara: 'from-teal-500 to-teal-600',
};

const typeLabels = {
  casa: 'Casa',
  terreno: 'Terreno',
  apartamento: 'Apartamento',
  area: 'Área',
  sitio: 'Sítio',
  chacara: 'Chácara',
};

export function PropertyCard({
  id,
  title,
  type,
  price,
  location,
  bedrooms,
  bathrooms,
  area,
  image,
  onClick,
}: PropertyCardProps) {
  return (
    <div
      onClick={onClick}
      className="group cursor-pointer rounded-xl overflow-hidden backdrop-blur-md bg-white/10 border border-white/20 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/20 hover:bg-white/15"
    >
      {/* Image Container */}
      <div className="relative h-40 bg-gradient-to-br from-primary/30 to-accent/30 overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${typeColors[type]} opacity-60`} />
        )}

        {/* Type Badge */}
        <div className={`absolute top-3 left-3 px-3 py-1 rounded-full bg-gradient-to-r ${typeColors[type]} text-white text-xs font-montserrat font-bold shadow-lg`}>
          {typeLabels[type]}
        </div>

        {/* Price Badge */}
        {price && (
          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm text-accent font-montserrat font-bold text-sm">
            R$ {(price / 1000).toFixed(0)}k
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-montserrat font-bold text-base text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {title}
          </h3>
          <div className="flex items-center gap-1 text-muted-foreground text-sm mt-1">
            <MapPin size={14} />
            <span className="line-clamp-1">{location}</span>
          </div>
        </div>

        {/* Features */}
        {(bedrooms || bathrooms || area) && (
          <div className="flex gap-3 pt-2 border-t border-white/10">
            {bedrooms !== undefined && (
              <div className="flex items-center gap-1 text-muted-foreground text-xs">
                <Bed size={14} />
                <span>{bedrooms}</span>
              </div>
            )}
            {bathrooms !== undefined && (
              <div className="flex items-center gap-1 text-muted-foreground text-xs">
                <Bath size={14} />
                <span>{bathrooms}</span>
              </div>
            )}
            {area !== undefined && (
              <div className="flex items-center gap-1 text-muted-foreground text-xs">
                <Ruler size={14} />
                <span>{area}m²</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
