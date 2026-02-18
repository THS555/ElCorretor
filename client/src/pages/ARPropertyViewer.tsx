import React, { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Camera, Download, RotateCcw, Maximize2 } from 'lucide-react';

/**
 * Visualizador de Imóveis em Realidade Aumentada
 * Permite visualizar imóveis no ambiente real através da câmera
 */
export default function ARPropertyViewer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const [arMode, setArMode] = useState<'marker' | 'markerless'>('markerless');
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);

  // Mock data de imóveis
  const properties = [
    {
      id: 1,
      title: 'Casa Moderna em Condomínio',
      price: 450000,
      area: 180,
      bedrooms: 3,
      bathrooms: 2,
      location: 'Floresta dos Ipês - Nova Santa Rita',
      color: '#10b981',
    },
    {
      id: 2,
      title: 'Terreno com Potencial',
      price: 150000,
      area: 500,
      location: 'Centro - Nova Santa Rita',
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
      color: '#3b82f6',
    },
  ];

  // Inicializar câmera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (error) {
      console.error('Erro ao acessar câmera:', error);
      alert('Não foi possível acessar a câmera do dispositivo');
    }
  };

  // Parar câmera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      setCameraActive(false);
    }
  };

  // Capturar screenshot
  const captureScreenshot = () => {
    if (canvasRef.current && videoRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
        const link = document.createElement('a');
        link.href = canvasRef.current.toDataURL('image/png');
        link.download = `ar-property-${Date.now()}.png`;
        link.click();
      }
    }
  };

  // Desenhar imóvel em AR
  useEffect(() => {
    if (!cameraActive || !canvasRef.current || !selectedProperty) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawARContent = () => {
      // Limpar canvas
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Posição do imóvel em AR
      const x = canvas.width / 2;
      const y = canvas.height / 2;

      // Desenhar caixa 3D simulada
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.rotate((rotation * Math.PI) / 180);

      // Cor do imóvel
      ctx.fillStyle = selectedProperty.color;
      ctx.globalAlpha = 0.7;
      ctx.fillRect(-60, -60, 120, 120);

      // Borda
      ctx.strokeStyle = selectedProperty.color;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 1;
      ctx.strokeRect(-60, -60, 120, 120);

      // Informações do imóvel
      ctx.fillStyle = 'white';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(selectedProperty.title.substring(0, 20), 0, -40);
      ctx.font = '12px Arial';
      ctx.fillText(`R$ ${(selectedProperty.price / 1000).toFixed(0)}k`, 0, -20);
      ctx.fillText(`${selectedProperty.area}m²`, 0, 0);

      ctx.restore();

      // Indicadores de distância
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.font = '12px Arial';
      ctx.fillText(`Distância: ~${(Math.random() * 50 + 10).toFixed(1)}m`, 20, 30);
      ctx.fillText(`Escala: ${scale.toFixed(1)}x`, 20, 50);

      requestAnimationFrame(drawARContent);
    };

    drawARContent();
  }, [cameraActive, selectedProperty, scale, rotation]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-slate-900/80 border-b border-slate-700">
        <div className="container py-4">
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <Maximize2 className="text-emerald-400" />
            Visualizador AR
          </h1>
          <p className="text-sm text-slate-400">Visualize imóveis em Realidade Aumentada</p>
        </div>
      </div>

      {/* Modo AR */}
      <div className="container py-6 space-y-6">
        {/* Seletor de Modo */}
        <Card className="bg-slate-800/50 border-slate-700 p-4">
          <div className="flex gap-2 mb-4">
            <Button
              onClick={() => setArMode('markerless')}
              variant={arMode === 'markerless' ? 'default' : 'outline'}
              className="flex-1"
            >
              Sem Marcador
            </Button>
            <Button
              onClick={() => setArMode('marker')}
              variant={arMode === 'marker' ? 'default' : 'outline'}
              className="flex-1"
            >
              Com Marcador
            </Button>
          </div>
        </Card>

        {/* Câmera AR */}
        {cameraActive ? (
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
                    AR ATIVO
                  </div>
                  <div className="text-white text-xs bg-black/50 px-2 py-1 rounded">
                    {selectedProperty?.title || 'Selecione um imóvel'}
                  </div>
                </div>

                {/* Bottom */}
                <div className="flex justify-center gap-2 pointer-events-auto">
                  <Button
                    onClick={captureScreenshot}
                    size="sm"
                    className="bg-blue-500 hover:bg-blue-600"
                  >
                    <Camera size={16} /> Capturar
                  </Button>
                  <Button
                    onClick={stopCamera}
                    size="sm"
                    variant="destructive"
                  >
                    Fechar
                  </Button>
                </div>
              </div>
            </div>

            {/* Controles de Transformação */}
            <Card className="bg-slate-800/50 border-slate-700 p-4 space-y-4">
              <div>
                <label className="text-sm text-slate-300 block mb-2">
                  Escala: {scale.toFixed(1)}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.1"
                  value={scale}
                  onChange={(e) => setScale(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-sm text-slate-300 block mb-2">
                  Rotação: {rotation}°
                </label>
                <input
                  type="range"
                  min="0"
                  max="360"
                  step="15"
                  value={rotation}
                  onChange={(e) => setRotation(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>

              <Button
                onClick={() => {
                  setScale(1);
                  setRotation(0);
                }}
                variant="outline"
                className="w-full"
              >
                <RotateCcw size={16} /> Resetar
              </Button>
            </Card>
          </div>
        ) : (
          <Card className="bg-slate-800/50 border-slate-700 p-8 text-center">
            <Camera size={48} className="mx-auto text-slate-400 mb-4" />
            <p className="text-slate-300 mb-4">Ative a câmera para visualizar imóveis em AR</p>
            <Button onClick={startCamera} size="lg" className="bg-emerald-500 hover:bg-emerald-600">
              <Camera size={20} /> Ativar Câmera
            </Button>
          </Card>
        )}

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
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: property.color }}
                      />
                      <h3 className="font-bold text-white">{property.title}</h3>
                    </div>
                    <p className="text-sm text-slate-400">{property.location}</p>
                    <div className="flex gap-4 mt-2 text-xs text-slate-300">
                      <span>💰 R$ {(property.price / 1000).toFixed(0)}k</span>
                      <span>📐 {property.area}m²</span>
                      {property.bedrooms && <span>🛏️ {property.bedrooms} quartos</span>}
                    </div>
                  </div>
                  {selectedProperty?.id === property.id && (
                    <div className="text-emerald-400 font-bold">✓</div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Informações */}
        <Card className="bg-slate-800/50 border-slate-700 p-4">
          <h3 className="font-bold text-white mb-2">💡 Dicas de Uso</h3>
          <ul className="text-sm text-slate-300 space-y-1">
            <li>• Selecione um imóvel para visualizá-lo em AR</li>
            <li>• Use os controles para ajustar escala e rotação</li>
            <li>• Capture screenshots para compartilhar com clientes</li>
            <li>• Funciona melhor em ambientes bem iluminados</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
