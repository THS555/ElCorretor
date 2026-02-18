import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, X, Music, Zap, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Apresentação Premium Automotiva
 * Experiência cinematográfica 3D para multimídia de carros
 * Otimizada para BYD e outros sistemas automotivos
 */

import { trpc } from '@/lib/trpc';

const defaultMusicOptions = [
  { id: 'ambient1', name: '🎵 Ambient Luxuoso', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 'ambient2', name: '🎵 Jazz Premium', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 'ambient3', name: '🎵 Clássica Cinematográfica', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export default function PremiumAutomotivePresentation() {
  const { data: properties = [] } = trpc.property.list.useQuery({});
  const [selectedProperties, setSelectedProperties] = useState<any[]>([]);
  const [isPresenting, setIsPresenting] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [selectedMusic, setSelectedMusic] = useState('ambient1');
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [musicOptions, setMusicOptions] = useState(defaultMusicOptions);
  const [customMusicName, setCustomMusicName] = useState('');
  const audioRef = useRef<HTMLAudioElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Adicionar musica personalizada
  const handleAddCustomMusic = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const newMusic = {
        id: `custom-${Date.now()}`,
        name: `🎵 ${file.name}`,
        url: url,
      };
      setMusicOptions([...musicOptions, newMusic]);
      setSelectedMusic(newMusic.id);
      setCustomMusicName(file.name);
    }
  };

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

  // Detectar swipe
  useEffect(() => {
    if (!isPresenting) return;

    const handleTouchStart = (e: TouchEvent) => {
      setTouchStart(e.changedTouches[0].clientX);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      setTouchEnd(e.changedTouches[0].clientX);
      handleSwipe(e.changedTouches[0].clientX);
    };

    const handleSwipe = (clientX: number) => {
      if (touchStart - clientX > 50) {
        // Swipe left - próximo
        handleNextProperty();
      }
      if (clientX - touchStart > 50) {
        // Swipe right - anterior
        handlePreviousProperty();
      }
    };

    document.addEventListener('touchstart', handleTouchStart, false);
    document.addEventListener('touchend', handleTouchEnd, false);

    return () => {
      document.removeEventListener('touchstart', handleTouchStart, false);
      document.removeEventListener('touchend', handleTouchEnd, false);
    };
  }, [touchStart, touchEnd, isPresenting, currentIndex, selectedProperties.length]);

  const handleSelectProperty = (property: any) => {
    if (selectedProperties.find((p) => p.id === property.id)) {
      setSelectedProperties(selectedProperties.filter((p) => p.id !== property.id));
    } else {
      setSelectedProperties([...selectedProperties, property]);
    }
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
    if (currentIndex < selectedProperties.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsPresenting(false);
      setIsPlaying(false);
    }
  };

  const handlePreviousProperty = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const getMusicUrl = () => {
    const music = musicOptions.find((m: any) => m.id === selectedMusic);
    return music?.url || '';
  };

  if (isPresenting && selectedProperties.length > 0) {
    const currentProperty = selectedProperties[currentIndex];
    const progress = ((currentIndex + 1) / selectedProperties.length) * 100;

    return (
      <div
        ref={containerRef}
        className="fixed inset-0 bg-black z-50 flex flex-col overflow-hidden"
        style={{ touchAction: 'none' }}
      >
        <style>{`
          @keyframes cinematic-zoom {
            0% { transform: scale(1.1) rotateZ(-2deg); opacity: 0; }
            50% { transform: scale(1.05) rotateZ(-1deg); }
            100% { transform: scale(1) rotateZ(0deg); opacity: 1; }
          }
          @keyframes cinematic-pan {
            0% { transform: translateX(-50px) translateY(-50px); }
            100% { transform: translateX(0) translateY(0); }
          }
          @keyframes glow-pulse {
            0%, 100% { box-shadow: 0 0 20px rgba(16, 185, 129, 0.3); }
            50% { box-shadow: 0 0 40px rgba(16, 185, 129, 0.6); }
          }
          @keyframes float-up {
            0% { transform: translateY(20px); opacity: 0; }
            100% { transform: translateY(0); opacity: 1; }
          }
          @keyframes shimmer {
            0% { background-position: -1000px 0; }
            100% { background-position: 1000px 0; }
          }
          .cinematic-image {
            animation: cinematic-zoom 1.2s cubic-bezier(0.34, 1.56, 0.64, 1);
            filter: brightness(1.1) contrast(1.05);
          }
          .info-panel {
            animation: float-up 1s ease-out 0.3s both;
          }
          .price-tag {
            animation: glow-pulse 2s ease-in-out infinite;
          }
          .shimmer-effect {
            background: linear-gradient(
              90deg,
              transparent,
              rgba(255, 255, 255, 0.1),
              transparent
            );
            background-size: 1000px 100%;
            animation: shimmer 2s infinite;
          }
        `}</style>

        {/* Fundo com efeito de profundidade */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-black to-black opacity-40 z-10" />

        {/* Imagem principal com efeito 3D */}
        <div className="flex-1 relative overflow-hidden">
          <img
            key={`${currentProperty.id}-${currentIndex}`}
            src={currentProperty.imageUrl || 'https://via.placeholder.com/1920x1080?text=ElCorretor+Luxury'}
            alt={currentProperty.title}
            className="cinematic-image w-full h-full object-cover"
          />

          {/* Overlay cinematográfico com gradientes */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />

          {/* Efeito de borda luminosa */}
          <div className="absolute inset-0 border-2 border-emerald-500/0 hover:border-emerald-500/20 transition-all duration-500" />
        </div>

        {/* Painel de Informações - Premium */}
        <div className="absolute inset-0 flex flex-col justify-end pointer-events-none">
          <div className="info-panel space-y-6 p-8 pb-32">
            {/* Título Principal */}
            <div className="space-y-2">
              <h1 className="text-5xl font-montserrat font-bold text-white drop-shadow-2xl leading-tight">
                {currentProperty.title}
              </h1>
              <div className="h-1 w-24 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full" />
            </div>

            {/* Descrição */}
            <p className="text-xl text-white/90 font-roboto drop-shadow-lg max-w-2xl leading-relaxed">
              {currentProperty.description}
            </p>

            {/* Localização */}
            <div className="flex items-center gap-3">
              <div className="w-1 h-8 bg-gradient-to-b from-emerald-400 to-emerald-600 rounded-full" />
              <p className="text-lg text-emerald-300 font-roboto drop-shadow-md">
                📍 {currentProperty.location}
              </p>
            </div>

            {/* Grid de Características Premium */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              {/* Preço */}
              <div className="bg-black/20 backdrop-blur-xl rounded-xl p-3 border border-emerald-400/10">
                <p className="text-[10px] text-emerald-300/60 font-roboto mb-1 uppercase tracking-widest">
                  💰 Valor
                </p>
                <p className="text-sm font-montserrat font-bold text-emerald-300/70">
                  R$ {(currentProperty.price / 1000).toFixed(0)}k
                </p>
              </div>

              {/* Área */}
              <div className="price-tag bg-gradient-to-br from-blue-500/20 to-blue-600/10 backdrop-blur-xl rounded-xl p-4 border border-blue-400/30">
                <p className="text-xs text-blue-300 font-roboto mb-2 uppercase tracking-widest">
                  📐 Área
                </p>
                <p className="text-3xl font-montserrat font-bold text-blue-300">
                  {currentProperty.area}m²
                </p>
              </div>

              {/* Quartos */}
              {currentProperty.bedrooms && (
                <div className="price-tag bg-gradient-to-br from-purple-500/20 to-purple-600/10 backdrop-blur-xl rounded-xl p-4 border border-purple-400/30">
                  <p className="text-xs text-purple-300 font-roboto mb-2 uppercase tracking-widest">
                    🛏️ Quartos
                  </p>
                  <p className="text-3xl font-montserrat font-bold text-purple-300">
                    {currentProperty.bedrooms}
                  </p>
                </div>
              )}

              {/* Banheiros */}
              {currentProperty.bathrooms && (
                <div className="price-tag bg-gradient-to-br from-orange-500/20 to-orange-600/10 backdrop-blur-xl rounded-xl p-4 border border-orange-400/30">
                  <p className="text-xs text-orange-300 font-roboto mb-2 uppercase tracking-widest">
                    🚿 Banheiros
                  </p>
                  <p className="text-3xl font-montserrat font-bold text-orange-300">
                    {currentProperty.bathrooms}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Controles - Posicionados para Multimídia Automotiva */}
        <div className="absolute top-6 right-6 flex gap-3 pointer-events-auto z-20">
          <Button
            onClick={() => setIsPresenting(false)}
            className="bg-red-500/80 hover:bg-red-600 text-white rounded-full p-3 h-auto shadow-lg"
          >
            <X size={24} />
          </Button>
        </div>

        {/* Indicador de Progresso Cinematográfico */}
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-white/10 z-20">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-500 ease-out shadow-lg shadow-emerald-500/50"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Número de Slide */}
        <div className="absolute bottom-6 left-6 bg-black/60 backdrop-blur-md rounded-lg px-4 py-2 z-20">
          <p className="text-sm text-white/80 font-roboto font-bold">
            {currentIndex + 1} / {selectedProperties.length}
          </p>
        </div>

        {/* Controles de Áudio e Navegação - Bottom Bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-6 space-y-4 z-20 pointer-events-auto">
          {/* Controles de Áudio */}
          <div className="flex items-center gap-4">
            <Button
              onClick={() => setIsPlaying(!isPlaying)}
              className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-full p-3 h-auto shadow-lg"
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
                className="flex-1 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <Volume2 size={18} className="text-white/60" />
            </div>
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

          {/* Dica de Swipe */}
          <p className="text-xs text-white/40 text-center font-roboto">
            💡 Deslize para navegar entre imóveis
          </p>
        </div>

        {/* Áudio */}
        <audio ref={audioRef} src={getMusicUrl()} loop onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-black pb-24">
      {/* Header Premium */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-gradient-to-b from-card/80 to-card/40 border-b border-emerald-500/20">
        <div className="container py-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border border-emerald-400/30">
              <Zap className="text-emerald-400" size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-montserrat font-bold text-white">Apresentação Premium</h1>
              <p className="text-sm text-emerald-300 mt-1">Experiência Cinematográfica para Multimídia Automotiva</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8 space-y-8">
        {/* Info Box */}
        <div className="rounded-xl backdrop-blur-md bg-gradient-to-br from-emerald-500/10 to-blue-500/10 border border-emerald-400/30 p-6 space-y-3">
          <p className="text-sm text-emerald-300 font-roboto font-bold">✨ EXPERIÊNCIA PREMIUM</p>
          <p className="text-white font-roboto leading-relaxed">
            Crie apresentações cinematográficas otimizadas para multimídia automotiva. Com efeitos 3D, áudio surround e controles por gestos, impressione seus clientes durante o trajeto!
          </p>
          <div className="grid grid-cols-3 gap-3 pt-3">
            <div className="text-center">
              <p className="text-2xl">🎬</p>
              <p className="text-xs text-white/70 mt-1">Efeitos 3D</p>
            </div>
            <div className="text-center">
              <p className="text-2xl">🎵</p>
              <p className="text-xs text-white/70 mt-1">Áudio Premium</p>
            </div>
            <div className="text-center">
              <p className="text-2xl">👆</p>
              <p className="text-xs text-white/70 mt-1">Swipe Gesture</p>
            </div>
          </div>
        </div>

        {/* Seleção de Música */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <h2 className="font-montserrat font-bold text-white text-lg flex items-center gap-2">
            <Music size={20} className="text-emerald-400" />
            🎵 Trilha Sonora
          </h2>

          <div className="grid grid-cols-1 gap-3">
            {musicOptions.map((music: any) => (
              <button
                key={music.id}
                onClick={() => setSelectedMusic(music.id)}
                className={`p-4 rounded-lg text-left transition-all border-2 ${selectedMusic === music.id
                    ? 'bg-emerald-500/20 border-emerald-400'
                    : 'bg-muted/30 border-muted/50 hover:bg-muted/50'
                  }`}
              >
                <p className="font-roboto font-medium text-white">{music.name}</p>
              </button>
            ))}
          </div>

          {/* Adicionar Musica Personalizada */}
          <div className="pt-4 border-t border-white/20">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleAddCustomMusic}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-300 font-roboto font-medium"
            >
              <Upload size={18} className="mr-2" />
              Adicionar Musica do Celular
            </Button>
            {customMusicName && (
              <p className="text-xs text-emerald-300 mt-2 text-center">✓ {customMusicName}</p>
            )}
          </div>
        </div>

        {/* Seleção de Imóveis */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <h2 className="font-montserrat font-bold text-white text-lg">🏠 Selecione os Imóveis</h2>

          <div className="grid grid-cols-1 gap-4">
            {properties.map((property: any) => (
              <div
                key={property.id}
                onClick={() => handleSelectProperty(property)}
                className={`p-4 rounded-lg cursor-pointer transition-all border-2 ${selectedProperties.find((p) => p.id === property.id)
                    ? 'border-emerald-400 bg-emerald-500/10'
                    : 'border-muted/50 bg-muted/30 hover:bg-muted/50'
                  }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-roboto font-medium text-white">{property.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{property.neighborhood}, {property.city}</p>
                    <p className="text-sm text-emerald-300 font-montserrat font-bold mt-2">
                      R$ {property.price.toLocaleString('pt-BR')} • {property.area}m²
                    </p>
                  </div>
                  <div
                    className={`w-6 h-6 rounded border-2 flex items-center justify-center ${selectedProperties.find((p) => p.id === property.id)
                        ? 'bg-emerald-400 border-emerald-400'
                        : 'border-muted/50'
                      }`}
                  >
                    {selectedProperties.find((p) => p.id === property.id) && (
                      <span className="text-black text-sm font-bold">✓</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Start Button */}
        <Button
          onClick={handleStartPresentation}
          disabled={selectedProperties.length === 0}
          className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:shadow-lg hover:shadow-emerald-500/50 text-white font-montserrat font-bold h-14 text-lg disabled:opacity-50"
        >
          <Zap size={20} className="mr-2" />
          Iniciar Apresentação Premium
        </Button>
      </div>
    </div>
  );
}
