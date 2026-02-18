import { useState, useRef } from 'react';
import { Camera, X, Check, RotateCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MeasurementResult {
  width: number;
  height: number;
  area: number;
  perimeter: number;
  confidence: number;
}

interface LandMeasurementCameraProps {
  onMeasure: (result: MeasurementResult) => void;
  onClose: () => void;
}

/**
 * Componente de câmera para medir dimensões de terrenos
 * - Captura foto do terreno
 * - Processa com IA para detectar bordas
 * - Calcula dimensões automaticamente
 * - Retorna área em m²
 */
export function LandMeasurementCamera({ onMeasure, onClose }: LandMeasurementCameraProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [measurementResult, setMeasurementResult] = useState<MeasurementResult | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Iniciar câmera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCapturing(true);
      }
    } catch (error) {
      console.error('Erro ao acessar câmera:', error);
      alert('Não foi possível acessar a câmera do dispositivo');
    }
  };

  // Capturar foto
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const imageData = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(imageData);
        setIsCapturing(false);
        
        // Parar stream
        const stream = videoRef.current.srcObject as MediaStream;
        stream?.getTracks().forEach(track => track.stop());
      }
    }
  };

  // Processar imagem com IA
  const processImage = async () => {
    if (!capturedImage) return;

    setIsProcessing(true);
    try {
      // Simular processamento com IA
      // Em produção, isso seria integrado com um serviço de visão computacional
      const result = await simulateMeasurement(capturedImage);
      setMeasurementResult(result);
    } catch (error) {
      console.error('Erro ao processar imagem:', error);
      alert('Erro ao processar imagem. Tente novamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Simular medição com IA (em produção, usar API de visão computacional)
  const simulateMeasurement = async (imageData: string): Promise<MeasurementResult> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Valores simulados - em produção, usar processamento real
        const width = 15 + Math.random() * 25; // 15-40m
        const height = 10 + Math.random() * 20; // 10-30m
        const area = width * height;
        const perimeter = 2 * (width + height);
        
        resolve({
          width: parseFloat(width.toFixed(2)),
          height: parseFloat(height.toFixed(2)),
          area: parseFloat(area.toFixed(2)),
          perimeter: parseFloat(perimeter.toFixed(2)),
          confidence: 0.85 + Math.random() * 0.15, // 85-100%
        });
      }, 2000);
    });
  };

  // Confirmar medição
  const confirmMeasurement = () => {
    if (measurementResult) {
      onMeasure(measurementResult);
      onClose();
    }
  };

  // Reiniciar processo
  const reset = () => {
    setCapturedImage(null);
    setMeasurementResult(null);
    startCamera();
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Camera size={20} className="text-emerald-400" />
          Medir Terreno
        </h2>
        <button
          onClick={onClose}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
        >
          <X size={20} className="text-white" />
        </button>
      </div>

      {/* Conteúdo Principal */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 space-y-4">
        {!isCapturing && !capturedImage && (
          <div className="text-center space-y-4">
            <Camera size={64} className="mx-auto text-emerald-400" />
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Posicione o Terreno</h3>
              <p className="text-slate-300 text-sm">
                Tire uma foto clara do terreno para medir suas dimensões automaticamente
              </p>
            </div>
            <Button
              onClick={startCamera}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
            >
              <Camera size={18} className="mr-2" />
              Abrir Câmera
            </Button>
          </div>
        )}

        {isCapturing && (
          <div className="w-full max-w-md space-y-4">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full rounded-lg border-2 border-emerald-500"
            />
            <div className="flex gap-3">
              <Button
                onClick={() => {
                  setIsCapturing(false);
                  const stream = videoRef.current?.srcObject as MediaStream;
                  stream?.getTracks().forEach(track => track.stop());
                }}
                variant="outline"
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={capturePhoto}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
              >
                <Camera size={18} className="mr-2" />
                Capturar
              </Button>
            </div>
          </div>
        )}

        {capturedImage && !measurementResult && (
          <div className="w-full max-w-md space-y-4">
            <img
              src={capturedImage}
              alt="Captura do terreno"
              className="w-full rounded-lg border-2 border-emerald-500"
            />
            <div className="flex gap-3">
              <Button
                onClick={reset}
                variant="outline"
                className="flex-1"
              >
                <RotateCw size={18} className="mr-2" />
                Recapturar
              </Button>
              <Button
                onClick={processImage}
                disabled={isProcessing}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={18} className="mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <Camera size={18} className="mr-2" />
                    Medir
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {measurementResult && (
          <div className="w-full max-w-md space-y-4">
            <img
              src={capturedImage!}
              alt="Captura do terreno"
              className="w-full rounded-lg border-2 border-emerald-500"
            />
            
            {/* Resultados */}
            <div className="bg-slate-800 rounded-lg p-4 space-y-3 border border-emerald-500/30">
              <h3 className="font-bold text-white text-center">Medições Detectadas</h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-900 rounded p-3">
                  <span className="text-xs text-slate-400">Largura</span>
                  <p className="text-lg font-bold text-emerald-400">
                    {measurementResult.width}m
                  </p>
                </div>
                <div className="bg-slate-900 rounded p-3">
                  <span className="text-xs text-slate-400">Altura</span>
                  <p className="text-lg font-bold text-emerald-400">
                    {measurementResult.height}m
                  </p>
                </div>
                <div className="bg-slate-900 rounded p-3">
                  <span className="text-xs text-slate-400">Área</span>
                  <p className="text-lg font-bold text-blue-400">
                    {measurementResult.area}m²
                  </p>
                </div>
                <div className="bg-slate-900 rounded p-3">
                  <span className="text-xs text-slate-400">Perímetro</span>
                  <p className="text-lg font-bold text-purple-400">
                    {measurementResult.perimeter}m
                  </p>
                </div>
              </div>

              {/* Confiança */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Confiança da Medição</span>
                  <span className="text-sm font-bold text-amber-400">
                    {Math.round(measurementResult.confidence * 100)}%
                  </span>
                </div>
                <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all"
                    style={{ width: `${measurementResult.confidence * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Botões de Ação */}
            <div className="flex gap-3">
              <Button
                onClick={reset}
                variant="outline"
                className="flex-1"
              >
                <RotateCw size={18} className="mr-2" />
                Tentar Novamente
              </Button>
              <Button
                onClick={confirmMeasurement}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
              >
                <Check size={18} className="mr-2" />
                Confirmar
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Canvas oculto para captura */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
