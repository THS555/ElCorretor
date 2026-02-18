import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, X, Plus, Trash2, Music, Upload, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';

/**
 * Apresentação Cinema com Transições Suaves
 * Selecione imóveis e crie uma apresentação com música e transições profissionais
 */

interface Property {
  id: string;
  title: string;
  price: number;
  area: number;
  bedrooms?: number;
  bathrooms?: number;
  type: string;
  image?: string;
  description?: string;
  location?: string;
}

type TransitionType = 'fade' | 'slide-left' | 'slide-right';

// Dados reais virão do tRPC

const musicOptions = [
  { id: 'ambient1', name: '🎵 Ambient Relaxante', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 'ambient2', name: '🎵 Jazz Suave', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 'ambient3', name: '🎵 Clássica Elegante', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
  { id: 'custom', name: '🎵 Outra (Carregar Arquivo)', url: '' },
];

const transitionOptions: { id: TransitionType; name: string }[] = [
  { id: 'fade', name: '✨ Fade (Desvanecimento)' },
  { id: 'slide-left', name: '➡️ Slide Esquerda' },
  { id: 'slide-right', name: '⬅️ Slide Direita' },
];

export default function CinemaPresentation() {
  const { data: allProperties = [] } = trpc.property.list.useQuery({});
  const availableProperties: Property[] = allProperties.map((p: any) => ({
    id: String(p.id),
    title: p.title,
    price: p.price || 0,
    area: p.area || 0,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    type: p.type,
    description: p.description,
    location: `${p.neighborhood || ''} - ${p.city}`,
  }));
  const [selectedProperties, setSelectedProperties] = useState<Property[]>([]);
  const [isPresenting, setIsPresenting] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [selectedMusic, setSelectedMusic] = useState('ambient1');
  const [customMusicUrl, setCustomMusicUrl] = useState('');
  const [selectedTransition, setSelectedTransition] = useState<TransitionType>('fade');
  const [transitionDirection, setTransitionDirection] = useState<'next' | 'prev'>('next');
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-play quando iniciar apresentação
  useEffect(() => {
    if (isPresenting && audioRef.current && isPlaying) {
      audioRef.current.play().catch(() => {
        console.log('Autoplay bloqueado pelo navegador');
      });
    }
  }, [isPresenting, isPlaying]);

  // Sincronizar volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleSelectProperty = (property: Property) => {
    if (selectedProperties.find((p) => p.id === property.id)) {
      setSelectedProperties(selectedProperties.filter((p) => p.id !== property.id));
    } else {
      setSelectedProperties([...selectedProperties, property]);
    }
  };

  const handleRemoveProperty = (id: string) => {
    setSelectedProperties(selectedProperties.filter((p) => p.id !== id));
  };

  const handleStartPresentation = () => {
    if (selectedProperties.length === 0) {
      alert('Selecione pelo menos um imóvel');
      return;
    }
    setIsPresenting(true);
    setCurrentIndex(0);
    setIsPlaying(true);
  };

  const handleNextProperty = () => {
    setTransitionDirection('next');
    if (currentIndex < selectedProperties.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsPresenting(false);
      setIsPlaying(false);
    }
  };

  const handlePreviousProperty = () => {
    setTransitionDirection('prev');
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleMusicSelect = (musicId: string) => {
    setSelectedMusic(musicId);
    if (musicId !== 'custom') {
      setCustomMusicUrl('');
    }
  };

  const handleCustomMusicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCustomMusicUrl(url);
      setSelectedMusic('custom');
    }
  };

  const getMusicUrl = () => {
    if (selectedMusic === 'custom' && customMusicUrl) {
      return customMusicUrl;
    }
    const music = musicOptions.find((m) => m.id === selectedMusic);
    return music?.url || '';
  };

  const getTransitionClass = () => {
    if (selectedTransition === 'fade') {
      return 'animate-fade-in';
    } else if (selectedTransition === 'slide-left') {
      return transitionDirection === 'next' ? 'animate-slide-in-left' : 'animate-slide-in-right';
    } else if (selectedTransition === 'slide-right') {
      return transitionDirection === 'next' ? 'animate-slide-in-right' : 'animate-slide-in-left';
    }
    return 'animate-fade-in';
  };

  if (isPresenting && selectedProperties.length > 0) {
    const currentProperty = selectedProperties[currentIndex];

    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col overflow-hidden">
        {/* Imagem em tela cheia com transição */}
        <div className="flex-1 relative overflow-hidden">
          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes slideInLeft {
              from { transform: translateX(100%); opacity: 0; }
              to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideInRight {
              from { transform: translateX(-100%); opacity: 0; }
              to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOutLeft {
              from { transform: translateX(0); opacity: 1; }
              to { transform: translateX(-100%); opacity: 0; }
            }
            @keyframes slideOutRight {
              from { transform: translateX(0); opacity: 1; }
              to { transform: translateX(100%); opacity: 0; }
            }
            .animate-fade-in {
              animation: fadeIn 0.8s ease-in-out;
            }
            .animate-slide-in-left {
              animation: slideInLeft 0.8s ease-in-out;
            }
            .animate-slide-in-right {
              animation: slideInRight 0.8s ease-in-out;
            }
          `}</style>

          <img
            key={`${currentProperty.id}-${currentIndex}`}
            src={currentProperty.image}
            alt={currentProperty.title}
            className={`w-full h-full object-cover ${getTransitionClass()}`}
          />

          {/* Overlay com informações */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent flex flex-col justify-end p-8">
            {/* Informações do Imóvel com animação */}
            <div className="space-y-4 mb-8 animate-fade-in">
              <h1 className="text-4xl font-montserrat font-bold text-white drop-shadow-lg">
                {currentProperty.title}
              </h1>

              <p className="text-lg text-white/90 font-roboto drop-shadow-md">
                {currentProperty.description}
              </p>

              <p className="text-sm text-white/70 font-roboto drop-shadow-md">
                📍 {currentProperty.location}
              </p>

              {/* Características com animação */}
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 hover:bg-white/20 transition-all transform hover:scale-105">
                  <p className="text-xs text-white/60 font-roboto mb-1">💰 Preço</p>
                  <p className="text-2xl font-montserrat font-bold text-accent">
                    R$ {currentProperty.price.toLocaleString('pt-BR')}
                  </p>
                </div>

                <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 hover:bg-white/20 transition-all transform hover:scale-105">
                  <p className="text-xs text-white/60 font-roboto mb-1">📐 Área</p>
                  <p className="text-2xl font-montserrat font-bold text-primary">
                    {currentProperty.area}m²
                  </p>
                </div>

                {currentProperty.bedrooms && (
                  <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 hover:bg-white/20 transition-all transform hover:scale-105">
                    <p className="text-xs text-white/60 font-roboto mb-1">🛏️ Quartos</p>
                    <p className="text-2xl font-montserrat font-bold text-emerald-400">
                      {currentProperty.bedrooms}
                    </p>
                  </div>
                )}

                {currentProperty.bathrooms && (
                  <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 hover:bg-white/20 transition-all transform hover:scale-105">
                    <p className="text-xs text-white/60 font-roboto mb-1">🚿 Banheiros</p>
                    <p className="text-2xl font-montserrat font-bold text-emerald-400">
                      {currentProperty.bathrooms}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Controles */}
          <div className="absolute top-4 right-4 flex gap-2">
            <Button
              onClick={() => setIsPresenting(false)}
              className="bg-red-500/80 hover:bg-red-600 text-white rounded-full p-3 h-auto shadow-lg"
            >
              <X size={24} />
            </Button>
          </div>

          {/* Indicador de progresso */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div
              className="h-full bg-accent transition-all duration-500 ease-out"
              style={{ width: `${((currentIndex + 1) / selectedProperties.length) * 100}%` }}
            />
          </div>

          {/* Tipo de transição exibido */}
          <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md rounded-lg px-3 py-2">
            <p className="text-xs text-white/70 font-roboto">
              {transitionOptions.find((t) => t.id === selectedTransition)?.name}
            </p>
          </div>
        </div>

        {/* Controles de Áudio e Navegação */}
        <div className="bg-black/80 backdrop-blur-md border-t border-white/10 p-6 space-y-4">
          {/* Controles de Áudio */}
          <div className="flex items-center gap-4">
            <Button
              onClick={() => setIsPlaying(!isPlaying)}
              className="bg-accent hover:bg-accent/80 text-white rounded-full p-3 h-auto shadow-lg"
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </Button>

            <div className="flex-1 flex items-center gap-2">
              <VolumeX size={18} className="text-white/60" />
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="flex-1 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-accent"
              />
              <Volume2 size={18} className="text-white/60" />
            </div>

            <span className="text-sm text-white/60 font-roboto font-bold">
              {currentIndex + 1} / {selectedProperties.length}
            </span>
          </div>

          {/* Controles de Navegação */}
          <div className="flex gap-4">
            <Button
              onClick={handlePreviousProperty}
              disabled={currentIndex === 0}
              className="flex-1 bg-white/10 hover:bg-white/20 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Anterior
            </Button>

            <Button
              onClick={handleNextProperty}
              className="flex-1 bg-white/10 hover:bg-white/20 text-white"
            >
              Próximo →
            </Button>
          </div>
        </div>

        {/* Áudio */}
        <audio ref={audioRef} src={getMusicUrl()} loop onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <Music className="text-accent" size={24} />
            <div>
              <h1 className="text-2xl font-montserrat font-bold text-foreground">Apresentação Cinema</h1>
              <p className="text-sm text-muted-foreground mt-1">Crie apresentações profissionais com transições suaves</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Seleção de Transição */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <h2 className="font-montserrat font-bold text-foreground text-lg flex items-center gap-2">
            <Zap size={20} className="text-accent" />
            Selecione a Transição
          </h2>

          <div className="grid grid-cols-1 gap-3">
            {transitionOptions.map((transition) => (
              <button
                key={transition.id}
                onClick={() => setSelectedTransition(transition.id)}
                className={`p-4 rounded-lg text-left transition-all ${
                  selectedTransition === transition.id
                    ? 'bg-accent/30 border border-accent'
                    : 'bg-muted/30 border border-muted/50 hover:bg-muted/50'
                }`}
              >
                <p className="font-roboto font-medium text-foreground">{transition.name}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Seleção de Música */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <h2 className="font-montserrat font-bold text-foreground text-lg">🎵 Selecione a Música</h2>

          <div className="grid grid-cols-1 gap-3">
            {musicOptions.map((music) => (
              <button
                key={music.id}
                onClick={() => handleMusicSelect(music.id)}
                className={`p-4 rounded-lg text-left transition-all ${
                  selectedMusic === music.id
                    ? 'bg-accent/30 border border-accent'
                    : 'bg-muted/30 border border-muted/50 hover:bg-muted/50'
                }`}
              >
                <p className="font-roboto font-medium text-foreground">{music.name}</p>
              </button>
            ))}
          </div>

          {selectedMusic === 'custom' && !customMusicUrl && (
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-primary/20 hover:bg-primary/30 text-primary border border-primary/50"
            >
              <Upload size={18} className="mr-2" />
              Carregar Arquivo de Música
            </Button>
          )}

          {customMusicUrl && (
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <p className="text-sm text-emerald-200 font-roboto">✅ Música personalizada carregada</p>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleCustomMusicUpload}
            className="hidden"
          />
        </div>

        {/* Seleção de Imóveis */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <h2 className="font-montserrat font-bold text-foreground text-lg">🏠 Selecione os Imóveis</h2>

          <div className="grid grid-cols-1 gap-4">
            {availableProperties.map((property: Property) => (
              <div
                key={property.id}
                onClick={() => handleSelectProperty(property)}
                className={`p-4 rounded-lg cursor-pointer transition-all border-2 ${
                  selectedProperties.find((p) => p.id === property.id)
                    ? 'border-accent bg-accent/10'
                    : 'border-muted/50 bg-muted/30 hover:bg-muted/50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-roboto font-medium text-foreground">{property.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{property.location}</p>
                    <p className="text-sm text-accent font-montserrat font-bold mt-2">
                      R$ {property.price.toLocaleString('pt-BR')} • {property.area}m²
                    </p>
                  </div>
                  <div
                    className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                      selectedProperties.find((p) => p.id === property.id)
                        ? 'bg-accent border-accent'
                        : 'border-muted/50'
                    }`}
                  >
                    {selectedProperties.find((p) => p.id === property.id) && (
                      <span className="text-white text-sm">✓</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Imóveis Selecionados */}
        {selectedProperties.length > 0 && (
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
            <h2 className="font-montserrat font-bold text-foreground text-lg">
              📋 Imóveis Selecionados ({selectedProperties.length})
            </h2>

            <div className="space-y-2">
              {selectedProperties.map((property, index) => (
                <div key={property.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div>
                    <p className="text-sm font-roboto font-medium text-foreground">
                      {index + 1}. {property.title}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleRemoveProperty(property.id)}
                    className="bg-red-500/20 hover:bg-red-500/30 text-red-300 p-2 h-auto"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Start Button */}
        <Button
          onClick={handleStartPresentation}
          disabled={selectedProperties.length === 0}
          className="w-full bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold h-12 disabled:opacity-50"
        >
          <Play size={18} className="mr-2" />
          Iniciar Apresentação Cinema
        </Button>
      </div>
    </div>
  );
}
