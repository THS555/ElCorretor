import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PhotoGalleryProps {
  images: string[];
  title?: string;
  className?: string;
}

/**
 * Componente de Galeria de Fotos com Carrossel e Zoom
 * - Exibe imagens em carrossel
 * - Suporta zoom in/out
 * - Navegação com setas e pontos
 * - Modal fullscreen
 */
export function PhotoGallery({ images, title, className }: PhotoGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageError, setImageError] = useState<Record<number, boolean>>({});

  // Validar se há imagens
  const validImages = images.filter((img) => img && typeof img === 'string');
  const hasImages = validImages.length > 0;

  // Navegar para próxima imagem
  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % validImages.length);
    setZoomLevel(1); // Reset zoom ao mudar imagem
  };

  // Navegar para imagem anterior
  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
    setZoomLevel(1); // Reset zoom ao mudar imagem
  };

  // Navegar para imagem específica
  const goToImage = (index: number) => {
    setCurrentIndex(index);
    setZoomLevel(1);
  };

  // Aumentar zoom
  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.2, 3));
  };

  // Diminuir zoom
  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 0.2, 1));
  };

  // Lidar com erro de carregamento de imagem
  const handleImageError = (index: number) => {
    setImageError((prev) => ({ ...prev, [index]: true }));
  };

  // Fechar fullscreen ao pressionar ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
      if (e.key === 'ArrowRight') goToNext();
      if (e.key === 'ArrowLeft') goToPrevious();
    };

    if (isFullscreen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isFullscreen, validImages.length]);

  // Sem imagens
  if (!hasImages) {
    return (
      <div className={cn('rounded-xl bg-muted/50 p-8 text-center', className)}>
        <p className="text-sm text-muted-foreground font-roboto">
          Nenhuma foto disponível para este imóvel
        </p>
      </div>
    );
  }

  const currentImage = validImages[currentIndex];
  const hasError = imageError[currentIndex];

  return (
    <>
      {/* Galeria Principal */}
      <div className={cn('space-y-4', className)}>
        {/* Imagem Principal */}
        <div className="relative rounded-xl overflow-hidden bg-black/50 aspect-video">
          {hasError ? (
            <div className="w-full h-full flex items-center justify-center bg-muted">
              <p className="text-sm text-muted-foreground">Erro ao carregar imagem</p>
            </div>
          ) : (
            <>
              <img
                src={currentImage}
                alt={`${title} - Foto ${currentIndex + 1}`}
                className="w-full h-full object-cover transition-transform duration-200"
                style={{ transform: `scale(${zoomLevel})` }}
                onError={() => handleImageError(currentIndex)}
              />

              {/* Overlay com controles */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200 flex items-end justify-between p-4">
                {/* Zoom Controls */}
                <div className="flex gap-2">
                  <button
                    onClick={handleZoomOut}
                    disabled={zoomLevel <= 1}
                    className="bg-black/50 hover:bg-black/70 disabled:opacity-50 text-white p-2 rounded-lg transition-colors"
                    title="Diminuir zoom (Z)"
                  >
                    <ZoomOut size={20} />
                  </button>
                  <button
                    onClick={handleZoomIn}
                    disabled={zoomLevel >= 3}
                    className="bg-black/50 hover:bg-black/70 disabled:opacity-50 text-white p-2 rounded-lg transition-colors"
                    title="Aumentar zoom (Z)"
                  >
                    <ZoomIn size={20} />
                  </button>
                </div>

                {/* Contador de Fotos */}
                <div className="bg-black/50 text-white px-3 py-1 rounded-lg text-sm font-roboto">
                  {currentIndex + 1} / {validImages.length}
                </div>

                {/* Fullscreen Button */}
                <button
                  onClick={() => setIsFullscreen(true)}
                  className="bg-black/50 hover:bg-black/70 text-white p-2 rounded-lg transition-colors"
                  title="Tela cheia"
                >
                  <ZoomIn size={20} />
                </button>
              </div>

              {/* Setas de Navegação */}
              {validImages.length > 1 && (
                <>
                  <button
                    onClick={goToPrevious}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-lg transition-colors"
                    title="Foto anterior (←)"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button
                    onClick={goToNext}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-lg transition-colors"
                    title="Próxima foto (→)"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}
            </>
          )}
        </div>

        {/* Miniaturas */}
        {validImages.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {validImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => goToImage(idx)}
                className={cn(
                  'flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200',
                  currentIndex === idx
                    ? 'border-primary ring-2 ring-primary/50'
                    : 'border-border hover:border-primary/50'
                )}
                title={`Foto ${idx + 1}`}
              >
                <img
                  src={img}
                  alt={`Miniatura ${idx + 1}`}
                  className="w-full h-full object-cover"
                  onError={() => handleImageError(idx)}
                />
              </button>
            ))}
          </div>
        )}

        {/* Pontos de Navegação */}
        {validImages.length > 1 && (
          <div className="flex justify-center gap-2">
            {validImages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => goToImage(idx)}
                className={cn(
                  'w-2 h-2 rounded-full transition-all duration-200',
                  currentIndex === idx ? 'bg-primary w-6' : 'bg-muted-foreground/50 hover:bg-muted-foreground'
                )}
                title={`Ir para foto ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal Fullscreen */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-black/80 border-b border-white/10">
            <h2 className="text-white font-montserrat font-bold">{title}</h2>
            <button
              onClick={() => setIsFullscreen(false)}
              className="text-white hover:text-gray-300 transition-colors"
              title="Fechar (ESC)"
            >
              <X size={24} />
            </button>
          </div>

          {/* Imagem Fullscreen */}
          <div className="flex-1 flex items-center justify-center overflow-hidden relative">
            {hasError ? (
              <div className="text-white text-center">
                <p className="text-lg">Erro ao carregar imagem</p>
              </div>
            ) : (
              <>
                <img
                  src={currentImage}
                  alt={`${title} - Foto ${currentIndex + 1} (Fullscreen)`}
                  className="max-w-full max-h-full object-contain transition-transform duration-200"
                  style={{ transform: `scale(${zoomLevel})` }}
                />

                {/* Controles Fullscreen */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4 bg-black/80 p-4 rounded-lg">
                  <button
                    onClick={goToPrevious}
                    className="text-white hover:text-gray-300 transition-colors"
                    title="Anterior (←)"
                  >
                    <ChevronLeft size={24} />
                  </button>

                  <div className="flex gap-2 items-center px-4 border-l border-r border-white/20">
                    <button
                      onClick={handleZoomOut}
                      disabled={zoomLevel <= 1}
                      className="text-white hover:text-gray-300 disabled:opacity-50 transition-colors"
                      title="Diminuir zoom"
                    >
                      <ZoomOut size={20} />
                    </button>
                    <span className="text-white text-sm font-roboto w-12 text-center">
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                      onClick={handleZoomIn}
                      disabled={zoomLevel >= 3}
                      className="text-white hover:text-gray-300 disabled:opacity-50 transition-colors"
                      title="Aumentar zoom"
                    >
                      <ZoomIn size={20} />
                    </button>
                  </div>

                  <button
                    onClick={goToNext}
                    className="text-white hover:text-gray-300 transition-colors"
                    title="Próxima (→)"
                  >
                    <ChevronRight size={24} />
                  </button>
                </div>

                {/* Contador Fullscreen */}
                <div className="absolute top-8 right-8 bg-black/80 text-white px-4 py-2 rounded-lg font-roboto">
                  {currentIndex + 1} / {validImages.length}
                </div>
              </>
            )}
          </div>

          {/* Footer com Miniaturas */}
          <div className="bg-black/80 border-t border-white/10 p-4 overflow-x-auto">
            <div className="flex gap-2">
              {validImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => goToImage(idx)}
                  className={cn(
                    'flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all duration-200',
                    currentIndex === idx
                      ? 'border-primary ring-2 ring-primary/50'
                      : 'border-white/20 hover:border-primary/50'
                  )}
                >
                  <img
                    src={img}
                    alt={`Miniatura ${idx + 1}`}
                    className="w-full h-full object-cover"
                    onError={() => handleImageError(idx)}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
