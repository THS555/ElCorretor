import { useState } from 'react';
import { Camera, Ruler, RotateCcw, Save, ChevronLeft, Info, Target, Square, Triangle } from 'lucide-react';
import { PremiumButton, PremiumButtonGrid, PremiumCard } from '@/components/PremiumButton';
import { useLocation } from 'wouter';

/**
 * VisionCameraPage - Medição de Terrenos com Câmera
 * 
 * Esta página simula a funcionalidade de medição de terrenos usando a câmera.
 * Em um app React Native real, usaria react-native-vision-camera com ARKit/ARCore.
 * 
 * Para web, oferecemos uma interface de demonstração com cálculos manuais.
 */

interface Measurement {
  id: string;
  type: 'length' | 'area' | 'perimeter';
  value: number;
  unit: string;
  label: string;
  timestamp: Date;
}

export default function VisionCameraPage() {
  const [, navigate] = useLocation();
  const [isCapturing, setIsCapturing] = useState(false);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [manualMode, setManualMode] = useState(true);
  
  // Campos para medição manual
  const [length, setLength] = useState<number>(0);
  const [width, setWidth] = useState<number>(0);
  const [sides, setSides] = useState<number[]>([0, 0, 0, 0]);

  const calculateArea = () => {
    if (length > 0 && width > 0) {
      const area = length * width;
      const newMeasurement: Measurement = {
        id: Date.now().toString(),
        type: 'area',
        value: area,
        unit: 'm²',
        label: `Área: ${length}m x ${width}m`,
        timestamp: new Date(),
      };
      setMeasurements([newMeasurement, ...measurements]);
    }
  };

  const calculatePerimeter = () => {
    const validSides = sides.filter(s => s > 0);
    if (validSides.length >= 3) {
      const perimeter = validSides.reduce((acc, s) => acc + s, 0);
      const newMeasurement: Measurement = {
        id: Date.now().toString(),
        type: 'perimeter',
        value: perimeter,
        unit: 'm',
        label: `Perímetro: ${validSides.length} lados`,
        timestamp: new Date(),
      };
      setMeasurements([newMeasurement, ...measurements]);
    }
  };

  const clearMeasurements = () => {
    setMeasurements([]);
    setLength(0);
    setWidth(0);
    setSides([0, 0, 0, 0]);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/')}
              className="p-2 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 transition-colors"
            >
              <ChevronLeft className="h-5 w-5 text-white" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-white">Medir Terreno</h1>
              <p className="text-xs text-slate-400">Vision Camera</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {/* Info Card */}
        <div className="rounded-xl bg-gradient-to-br from-blue-900/30 to-blue-800/30 border border-blue-500/30 p-4 space-y-2">
          <div className="flex items-center gap-2 text-blue-400">
            <Info size={18} />
            <span className="font-semibold">Sobre a Medição</span>
          </div>
          <p className="text-sm text-slate-300">
            Esta ferramenta permite calcular áreas e perímetros de terrenos. 
            Em dispositivos móveis com react-native-vision-camera, a medição seria feita 
            automaticamente usando realidade aumentada (ARKit/ARCore).
          </p>
        </div>

        {/* Camera Preview Simulation */}
        <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <div className="aspect-video bg-slate-900 relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="p-4 rounded-full bg-slate-800 border border-slate-700 mx-auto w-fit">
                  <Camera size={48} className="text-slate-400" />
                </div>
                <p className="text-slate-400 text-sm">
                  Câmera AR disponível em dispositivos móveis
                </p>
                <p className="text-xs text-slate-500">
                  Use o modo manual abaixo para calcular medidas
                </p>
              </div>
            </div>
            
            {/* Grid overlay */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="w-full h-full grid grid-cols-3 grid-rows-3">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="border border-slate-700/30" />
                ))}
              </div>
            </div>

            {/* Crosshair */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <Target size={48} className="text-emerald-500/50" />
            </div>
          </div>
        </div>

        {/* Manual Measurement Mode */}
        <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30">
              <Square size={20} className="text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Calcular Área Retangular</h2>
              <p className="text-xs text-slate-400">Informe comprimento e largura</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-400">Comprimento (m)</label>
              <input
                type="number"
                value={length || ''}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 text-white rounded-md p-3 mt-1"
                placeholder="0"
              />
            </div>
            <div>
              <label className="text-sm text-slate-400">Largura (m)</label>
              <input
                type="number"
                value={width || ''}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 text-white rounded-md p-3 mt-1"
                placeholder="0"
              />
            </div>
          </div>

          {length > 0 && width > 0 && (
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <p className="text-sm text-slate-400">Área calculada:</p>
              <p className="text-2xl font-bold text-emerald-400">
                {formatNumber(length * width)} m²
              </p>
            </div>
          )}

          <PremiumButton onClick={calculateArea} icon={Ruler} variant="accent" fullWidth disabled={!length || !width}>
            Salvar Medição
          </PremiumButton>
        </div>

        {/* Perimeter Calculation */}
        <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/20 border border-blue-500/30">
              <Triangle size={20} className="text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Calcular Perímetro</h2>
              <p className="text-xs text-slate-400">Informe os lados do terreno</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {sides.map((side, index) => (
              <div key={index}>
                <label className="text-sm text-slate-400">Lado {index + 1} (m)</label>
                <input
                  type="number"
                  value={side || ''}
                  onChange={(e) => {
                    const newSides = [...sides];
                    newSides[index] = Number(e.target.value);
                    setSides(newSides);
                  }}
                  className="w-full bg-slate-900 border border-slate-600 text-white rounded-md p-3 mt-1"
                  placeholder="0"
                />
              </div>
            ))}
          </div>

          {sides.filter(s => s > 0).length >= 3 && (
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
              <p className="text-sm text-slate-400">Perímetro calculado:</p>
              <p className="text-2xl font-bold text-blue-400">
                {formatNumber(sides.reduce((acc, s) => acc + s, 0))} m
              </p>
            </div>
          )}

          <PremiumButton 
            onClick={calculatePerimeter} 
            icon={Ruler} 
            variant="primary" 
            fullWidth 
            disabled={sides.filter(s => s > 0).length < 3}
          >
            Salvar Perímetro
          </PremiumButton>
        </div>

        {/* Saved Measurements */}
        {measurements.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Medições Salvas</h2>
              <PremiumButton onClick={clearMeasurements} icon={RotateCcw} variant="secondary" size="sm">
                Limpar
              </PremiumButton>
            </div>

            <div className="space-y-3">
              {measurements.map((measurement) => (
                <div
                  key={measurement.id}
                  className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400">{measurement.label}</p>
                      <p className="text-xl font-bold text-white">
                        {formatNumber(measurement.value)} {measurement.unit}
                      </p>
                    </div>
                    <div className={`p-2 rounded-lg ${
                      measurement.type === 'area' 
                        ? 'bg-emerald-500/20 text-emerald-400' 
                        : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      {measurement.type === 'area' ? <Square size={20} /> : <Triangle size={20} />}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-4 space-y-2 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <p className="text-sm font-bold text-emerald-400">💡 Dicas para Medição</p>
          <ul className="text-sm text-slate-300 space-y-1">
            <li>• Use uma trena para medir os lados do terreno</li>
            <li>• Para terrenos irregulares, divida em formas menores</li>
            <li>• Considere incluir recuos obrigatórios no cálculo</li>
            <li>• Salve as medições para referência futura</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
