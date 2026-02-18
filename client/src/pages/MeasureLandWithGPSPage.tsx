import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, MapPin, Plus, Trash2, Save, Loader2, AlertCircle } from 'lucide-react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';
import { MapView } from '@/components/Map';
import { Card } from '@/components/ui/card';

/**
 * Página de Medição de Terreno com GPS
 * - Marcação de pontos caminhando usando geolocalização
 * - Cálculo de distância entre pontos
 * - Visualização em mapa
 * - Cálculo de perímetro e área aproximada
 */

interface GPSPoint {
  id: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: Date;
}

interface MeasurementResult {
  perimeter: number;
  area: number;
  pointCount: number;
  points: GPSPoint[];
}

// Função para calcular distância entre dois pontos (Haversine formula)
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371000; // Raio da Terra em metros
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Função para calcular área usando Shoelace formula
const calculatePolygonArea = (points: GPSPoint[]): number => {
  if (points.length < 3) return 0;

  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    area += points[i].latitude * points[j].longitude;
    area -= points[j].latitude * points[i].longitude;
  }

  // Converter para metros quadrados (aproximação)
  const R = 6371000; // Raio da Terra em metros
  const latRad = (points[0].latitude * Math.PI) / 180;
  const metersPerDegreeLat = (111320.754 * Math.cos(latRad)) / 1000;
  const metersPerDegreeLon = 40075017 / 360000;

  area = Math.abs(area / 2);
  area = area * metersPerDegreeLat * metersPerDegreeLon;

  return area;
};

export default function MeasureLandWithGPSPage() {
  const [, navigate] = useLocation();
  const [points, setPoints] = useState<GPSPoint[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [measurement, setMeasurement] = useState<MeasurementResult | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const polygonRef = useRef<google.maps.Polygon | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const watchIdRef = useRef<number | null>(null);

  // Iniciar rastreamento de GPS
  const startTracking = () => {
    if (!navigator.geolocation) {
      setError('Geolocalização não suportada neste navegador');
      return;
    }

    setIsTracking(true);
    setError(null);
    setPoints([]);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const newPoint: GPSPoint = {
          id: Date.now().toString(),
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date(),
        };

        setPoints((prev) => [...prev, newPoint]);
      },
      (err) => {
        setError(`Erro de GPS: ${err.message}`);
        setIsTracking(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );
  };

  // Parar rastreamento
  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);

    // Calcular medições
    if (points.length >= 3) {
      // Usar API de geometria do Google se disponível para maior precisão em áreas rurais
      let area = 0;
      let perimeter = 0;

      if (window.google?.maps?.geometry?.spherical) {
        const path = points.map(p => ({ lat: p.latitude, lng: p.longitude }));
        area = window.google.maps.geometry.spherical.computeArea(path);
        perimeter = window.google.maps.geometry.spherical.computeLength(path);
        // Adicionar o último segmento para fechar o perímetro se não for automático
        perimeter += calculateDistance(
          points[points.length - 1].latitude,
          points[points.length - 1].longitude,
          points[0].latitude,
          points[0].longitude
        );
      } else {
        area = calculatePolygonArea(points);
        // Cálculo de perímetro manual
        for (let i = 0; i < points.length; i++) {
          const nextIndex = (i + 1) % points.length;
          perimeter += calculateDistance(
            points[i].latitude,
            points[i].longitude,
            points[nextIndex].latitude,
            points[nextIndex].longitude
          );
        }
      }

      setMeasurement({
        perimeter,
        area,
        pointCount: points.length,
        points,
      });
    }
  };

  // Atualizar Mapa quando pontos mudam
  useEffect(() => {
    if (!map) return;

    // Limpar marcadores antigos
    markersRef.current.forEach(m => m.map = null);
    markersRef.current = [];

    // Desenhar polígono
    if (polygonRef.current) {
      polygonRef.current.setMap(null);
    }

    if (points.length > 0) {
      const path = points.map(p => ({ lat: p.latitude, lng: p.longitude }));

      polygonRef.current = new window.google.maps.Polygon({
        paths: path,
        strokeColor: "#10b981",
        strokeOpacity: 0.8,
        strokeWeight: 3,
        fillColor: "#10b981",
        fillOpacity: 0.35,
        map: map
      });

      // Adicionar marcadores nos vértices
      points.forEach((p, i) => {
        const marker = new window.google.maps.marker.AdvancedMarkerElement({
          map,
          position: { lat: p.latitude, lng: p.longitude },
          title: `Ponto ${i + 1}`,
        });
        markersRef.current.push(marker);
      });

      // Ajustar zoom se tiver pontos
      if (points.length === 1) {
        map.setCenter({ lat: points[0].latitude, lng: points[0].longitude });
        map.setZoom(18);
      }
    }
  }, [points, map]);

  // Adicionar ponto manualmente
  const addManualPoint = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newPoint: GPSPoint = {
            id: Date.now().toString(),
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date(),
          };
          setPoints((prev) => [...prev, newPoint]);
        },
        (err) => {
          setError(`Erro ao obter localização: ${err.message}`);
        }
      );
    }
  };

  // Remover ponto
  const removePoint = (id: string) => {
    setPoints((prev) => prev.filter((p) => p.id !== id));
    setMeasurement(null);
  };

  // Limpar tudo
  const clearAll = () => {
    setPoints([]);
    setMeasurement(null);
    setError(null);
  };

  // Salvar medição
  const handleSave = async () => {
    if (!measurement) return;

    setIsSaving(true);
    try {
      // Aqui você poderia salvar a medição no banco de dados
      // await trpc.property.saveMeasurement.mutate({...});
      console.log('Medição salva:', measurement);
      alert('Medição salva com sucesso!');
      navigate('/');
    } catch (err) {
      setError('Erro ao salvar medição');
    } finally {
      setIsSaving(false);
    }
  };

  const formatDistance = (meters: number) => {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(2)} km`;
    }
    return `${meters.toFixed(2)} m`;
  };

  const formatArea = (squareMeters: number) => {
    if (squareMeters >= 10000) {
      return `${(squareMeters / 10000).toFixed(2)} hectares`;
    }
    return `${squareMeters.toFixed(2)} m²`;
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
              <h1 className="text-xl font-bold text-white">Medir Terreno com GPS</h1>
              <p className="text-xs text-slate-400">Marque pontos caminhando</p>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full h-80 relative bg-slate-900 overflow-hidden">
        <MapView
          onMapReady={(m) => {
            setMap(m);
            m.setOptions({
              mapTypeId: 'satellite',
              tilt: 45
            });
          }}
        />
        <div className="absolute top-4 right-4 z-10">
          <Card className="bg-black/60 backdrop-blur-md border-white/10 p-2 flex flex-col gap-2">
            <button
              onClick={() => map?.setMapTypeId('roadmap')}
              className={`p-2 rounded text-xs ${map?.getMapTypeId() === 'roadmap' ? 'bg-primary text-white' : 'text-slate-300'}`}
            >
              Mapa
            </button>
            <button
              onClick={() => map?.setMapTypeId('satellite')}
              className={`p-2 rounded text-xs ${map?.getMapTypeId() === 'satellite' ? 'bg-primary text-white' : 'text-slate-300'}`}
            >
              Satélite
            </button>
          </Card>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {/* Info Card */}
        <div className="rounded-xl bg-gradient-to-br from-blue-900/30 to-blue-800/30 border border-blue-500/30 p-4 space-y-2">
          <div className="flex items-center gap-2 text-blue-400">
            <AlertCircle size={20} />
            <span className="font-medium">Como usar:</span>
          </div>
          <ul className="text-sm text-blue-300/80 space-y-1 ml-6">
            <li>1. Clique em "Iniciar Rastreamento" para começar a marcar pontos</li>
            <li>2. Caminhe ao redor do terreno - os pontos serão marcados automaticamente</li>
            <li>3. Clique em "Parar Rastreamento" quando terminar</li>
            <li>4. Revise os pontos e clique em "Salvar Medição"</li>
          </ul>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-xl bg-red-900/30 border border-red-500/30 p-4 text-red-400 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Tracking Controls */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={startTracking}
            disabled={isTracking}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            {isTracking ? (
              <>
                <Loader2 className="animate-spin mr-2" size={16} />
                Rastreando...
              </>
            ) : (
              <>
                <MapPin className="mr-2" size={16} />
                Iniciar
              </>
            )}
          </Button>
          <Button
            onClick={stopTracking}
            disabled={!isTracking}
            className="bg-orange-600 hover:bg-orange-700 text-white"
          >
            Parar
          </Button>
        </div>

        {/* Manual Point Addition */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={addManualPoint}
            variant="outline"
            className="border-primary/50"
          >
            <Plus className="mr-2" size={16} />
            Adicionar Ponto
          </Button>
          <Button
            onClick={clearAll}
            variant="outline"
            className="border-red-500/50 text-red-400"
          >
            <Trash2 className="mr-2" size={16} />
            Limpar Tudo
          </Button>
        </div>

        {/* Points List */}
        {points.length > 0 && (
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 space-y-3">
            <h3 className="font-montserrat font-bold text-foreground">
              Pontos Marcados ({points.length})
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {points.map((point, index) => (
                <div
                  key={point.id}
                  className="flex items-center justify-between bg-slate-800/50 rounded-lg p-3 text-sm"
                >
                  <div>
                    <p className="text-foreground font-medium">Ponto {index + 1}</p>
                    <p className="text-xs text-muted-foreground">
                      {point.latitude.toFixed(6)}, {point.longitude.toFixed(6)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Precisão: ±{point.accuracy.toFixed(1)}m
                    </p>
                  </div>
                  <button
                    onClick={() => removePoint(point.id)}
                    className="p-2 rounded-lg bg-red-600/20 hover:bg-red-600/40 text-red-400 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Measurement Results */}
        {measurement && (
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 space-y-4">
            <h3 className="font-montserrat font-bold text-foreground">Resultados da Medição</h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-slate-800/50 p-4 text-center">
                <p className="text-xs text-muted-foreground mb-2">Perímetro</p>
                <p className="text-2xl font-bold text-emerald-400">
                  {formatDistance(measurement.perimeter)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-800/50 p-4 text-center">
                <p className="text-xs text-muted-foreground mb-2">Área</p>
                <p className="text-2xl font-bold text-blue-400">
                  {formatArea(measurement.area)}
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-slate-800/50 p-4">
              <p className="text-xs text-muted-foreground mb-2">Pontos Coletados</p>
              <p className="text-lg font-bold text-foreground">{measurement.pointCount} pontos</p>
            </div>

            {/* Save Button */}
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="w-full bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold h-12"
            >
              {isSaving ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={16} />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="mr-2" size={16} />
                  Salvar Medição
                </>
              )}
            </Button>
          </div>
        )}

        {/* Info Box */}
        <div className="rounded-xl backdrop-blur-md bg-primary/10 border border-primary/30 p-4 space-y-2">
          <p className="text-sm text-foreground/80 font-roboto">
            💡 <strong>Dica:</strong> Para melhor precisão, use o modo de alta precisão do GPS e
            caminhe lentamente ao redor do terreno. A precisão depende do sinal de GPS disponível.
          </p>
        </div>
      </div>
    </div>
  );
}
