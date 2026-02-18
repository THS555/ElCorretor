import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MapPin, Navigation, Maximize2, Camera, ArrowUp } from 'lucide-react';
import { useARNavigation } from '@/hooks/useARNavigation';

/**
 * Integração de Mapa com Realidade Aumentada
 * Permite iniciar experiência AR a partir da localização do imóvel
 */
export default function MapARIntegration() {
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const [showAR, setShowAR] = useState(false);
  const [arMode, setArMode] = useState<'navigation' | 'viewer'>('navigation');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [deviceOrientation, setDeviceOrientation] = useState(0);

  // Mock data de imóveis com coordenadas
  const properties = [
    {
      id: 1,
      title: 'Casa Moderna em Condomínio',
      price: 450000,
      area: 180,
      bedrooms: 3,
      bathrooms: 2,
      location: 'Floresta dos Ipês - Nova Santa Rita',
      latitude: -29.9167,
      longitude: -51.3333,
      color: '#10b981',
    },
    {
      id: 2,
      title: 'Terreno com Potencial',
      price: 150000,
      area: 500,
      location: 'Centro - Nova Santa Rita',
      latitude: -29.9200,
      longitude: -51.3350,
      color: '#f97316',
    },
    {
      id: 3,
      title: 'Apartamento Moderno',
      price: 320000,
      area: 75,
      bedrooms: 2,
      bathrooms: 1,
      location: 'Berta Círio - Nova Santa Rita',
      latitude: -29.9150,
      longitude: -51.3320,
      color: '#3b82f6',
    },
  ];

  const arNavigation = useARNavigation(
    selectedProperty ? {
      latitude: selectedProperty.latitude,
      longitude: selectedProperty.longitude,
    } : null
  );

  // Inicializar câmera
  const startARNavigation = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setShowAR(true);
        setArMode('navigation');
      }
    } catch (error) {
      console.error('Erro ao acessar câmera:', error);
      alert('Não foi possível acessar a câmera');
    }
  };

  // Monitorar orientação do dispositivo
  useEffect(() => {
    const handleDeviceOrientation = (event: DeviceOrientationEvent) => {
      if (event.alpha !== null) {
        setDeviceOrientation(event.alpha);
      }
    };

    window.addEventListener('deviceorientation', handleDeviceOrientation);
    return () => window.removeEventListener('deviceorientation', handleDeviceOrientation);
  }, []);

  // Desenhar navegação AR
  useEffect(() => {
    if (!showAR || !canvasRef.current || !selectedProperty) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawNavigation = () => {
      // Limpar canvas
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Desenhar bússola
      ctx.save();
      ctx.translate(centerX, centerY);

      // Círculo de bússola
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 60, 0, Math.PI * 2);
      ctx.stroke();

      // Seta de direção (bearing)
      if (arNavigation.bearing !== null) {
        ctx.rotate((arNavigation.bearing * Math.PI) / 180);
        
        // Seta principal
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.moveTo(0, -50);
        ctx.lineTo(-10, -20);
        ctx.lineTo(10, -20);
        ctx.closePath();
        ctx.fill();

        // Triângulo de direção
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -60);
        ctx.lineTo(-5, -40);
        ctx.lineTo(5, -40);
        ctx.closePath();
        ctx.stroke();
      }

      ctx.restore();

      // Informações de distância
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      
      if (arNavigation.distance !== null) {
        const distanceText = arNavigation.distance < 1
          ? `${(arNavigation.distance * 1000).toFixed(0)}m`
          : `${arNavigation.distance.toFixed(2)}km`;
        ctx.fillText(`Distância: ${distanceText}`, centerX, 40);
      }

      if (arNavigation.bearing !== null) {
        ctx.fillText(`Direção: ${arNavigation.bearing.toFixed(0)}°`, centerX, 70);
      }

      // Status de proximidade
      if (arNavigation.isNearby) {
        ctx.fillStyle = '#10b981';
        ctx.fillText('✓ Você está perto do imóvel!', centerX, 100);
      }

      // Informações do imóvel
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.font = '14px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(`📍 ${selectedProperty.title}`, 20, canvas.height - 60);
      ctx.fillText(`💰 R$ ${(selectedProperty.price / 1000).toFixed(0)}k`, 20, canvas.height - 40);
      ctx.fillText(`📐 ${selectedProperty.area}m²`, 20, canvas.height - 20);

      requestAnimationFrame(drawNavigation);
    };

    drawNavigation();
  }, [showAR, selectedProperty, arNavigation]);

  const stopAR = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      setShowAR(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-slate-900/80 border-b border-slate-700">
        <div className="container py-4">
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <MapPin className="text-emerald-400" />
            Mapa + AR
          </h1>
          <p className="text-sm text-slate-400">Navegue até imóveis em Realidade Aumentada</p>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {showAR ? (
          // Modo AR
          <div className="space-y-4">
            <div className="relative rounded-lg overflow-hidden bg-black aspect-video">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full"
                width={640}
                height={480}
              />

              {/* Controles Overlay */}
              <div className="absolute inset-0 flex flex-col justify-between p-4 pointer-events-none">
                {/* Top */}
                <div className="flex justify-between items-start">
                  <div className="bg-emerald-500 text-white px-3 py-1 rounded-full text-sm font-bold pointer-events-auto">
                    NAVEGAÇÃO AR
                  </div>
                  {arNavigation.isNearby && (
                    <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold animate-pulse pointer-events-auto">
                      ✓ Chegou!
                    </div>
                  )}
                </div>

                {/* Bottom */}
                <div className="flex justify-center gap-2 pointer-events-auto">
                  <Button
                    onClick={stopAR}
                    size="sm"
                    variant="destructive"
                  >
                    Fechar
                  </Button>
                </div>
              </div>
            </div>

            {/* Informações de Navegação */}
            <Card className="bg-slate-800/50 border-slate-700 p-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400">Distância</p>
                  <p className="text-lg font-bold text-white">
                    {arNavigation.distance !== null
                      ? arNavigation.distance < 1
                        ? `${(arNavigation.distance * 1000).toFixed(0)}m`
                        : `${arNavigation.distance.toFixed(2)}km`
                      : 'Calculando...'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Direção</p>
                  <p className="text-lg font-bold text-white">
                    {arNavigation.bearing !== null ? `${arNavigation.bearing.toFixed(0)}°` : 'Calculando...'}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        ) : (
          // Modo Mapa
          <>
            {/* Seleção de Imóvel */}
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-white">Selecione um Imóvel</h2>
              <div className="grid grid-cols-1 gap-3">
                {properties.map((property) => (
                  <Card
                    key={property.id}
                    onClick={() => setSelectedProperty(property)}
                    className={`bg-slate-800/50 border-2 p-4 cursor-pointer transition-all ${
                      selectedProperty?.id === property.id
                        ? 'border-emerald-500 bg-slate-700/50'
                        : 'border-slate-700 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: property.color }}
                          />
                          <h3 className="font-bold text-white">{property.title}</h3>
                        </div>
                        <p className="text-sm text-slate-400">{property.location}</p>
                      </div>
                      {selectedProperty?.id === property.id && (
                        <div className="text-emerald-400 font-bold">✓</div>
                      )}
                    </div>
                    <div className="flex gap-4 text-xs text-slate-300">
                      <span>💰 R$ {(property.price / 1000).toFixed(0)}k</span>
                      <span>📐 {property.area}m²</span>
                      {property.bedrooms && <span>🛏️ {property.bedrooms} quartos</span>}
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Botão de Iniciar AR */}
            {selectedProperty && (
              <Button
                onClick={startARNavigation}
                size="lg"
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
              >
                <Navigation size={20} /> Navegar em AR
              </Button>
            )}

            {/* Informações */}
            <Card className="bg-slate-800/50 border-slate-700 p-4">
              <h3 className="font-bold text-white mb-2">💡 Como Funciona</h3>
              <ul className="text-sm text-slate-300 space-y-1">
                <li>• Selecione um imóvel na lista</li>
                <li>• Clique em "Navegar em AR"</li>
                <li>• Aponte o celular para a direção do imóvel</li>
                <li>• Siga a seta de navegação até chegar</li>
                <li>• Receba alerta quando estiver próximo</li>
              </ul>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
