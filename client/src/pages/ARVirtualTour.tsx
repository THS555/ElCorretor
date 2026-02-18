import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChevronRight, ChevronLeft, Ruler, MessageSquare, Camera, Home, X } from 'lucide-react';

/**
 * Tour Virtual em Realidade Aumentada
 * Permite caminhar pelos cômodos do imóvel em 3D
 */
export default function ARVirtualTour() {
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const [currentRoom, setCurrentRoom] = useState(0);
  const [showTour, setShowTour] = useState(false);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [selectedRoomNote, setSelectedRoomNote] = useState('');
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [measurements, setMeasurements] = useState<Record<number, string>>({});
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Mock data de imóveis com cômodos
  const properties = [
    {
      id: 1,
      title: 'Casa Moderna em Condomínio',
      price: 450000,
      area: 180,
      bedrooms: 3,
      bathrooms: 2,
      location: 'Floresta dos Ipês - Nova Santa Rita',
      rooms: [
        {
          id: 0,
          name: 'Sala de Estar',
          area: 45,
          description: 'Ampla sala com piso em porcelanato',
          color: '#e8f5e9',
          features: ['Piso em porcelanato', 'Iluminação natural', 'Ar condicionado'],
          nextRoom: 1,
          prevRoom: null,
        },
        {
          id: 1,
          name: 'Cozinha',
          area: 20,
          description: 'Cozinha equipada com armários planejados',
          color: '#fff3e0',
          features: ['Armários planejados', 'Pia em granito', 'Espaço para geladeira'],
          nextRoom: 2,
          prevRoom: 0,
        },
        {
          id: 2,
          name: 'Quarto Principal',
          area: 35,
          description: 'Quarto espaçoso com closet',
          color: '#f3e5f5',
          features: ['Closet integrado', 'Ar condicionado', 'Janelas grandes'],
          nextRoom: 3,
          prevRoom: 1,
        },
        {
          id: 3,
          name: 'Banheiro',
          area: 8,
          description: 'Banheiro completo com chuveiro',
          color: '#e1f5fe',
          features: ['Box em vidro', 'Espelho com iluminação', 'Ventilação'],
          nextRoom: 4,
          prevRoom: 2,
        },
        {
          id: 4,
          name: 'Varanda',
          area: 25,
          description: 'Varanda com vista para área verde',
          color: '#e0f2f1',
          features: ['Vista panorâmica', 'Espaço para móveis', 'Iluminação natural'],
          nextRoom: null,
          prevRoom: 3,
        },
      ],
    },
    {
      id: 2,
      title: 'Apartamento Moderno',
      price: 320000,
      area: 75,
      bedrooms: 2,
      bathrooms: 1,
      location: 'Berta Círio - Nova Santa Rita',
      rooms: [
        {
          id: 0,
          name: 'Sala',
          area: 25,
          description: 'Sala integrada com cozinha',
          color: '#f1f8e9',
          features: ['Piso em porcelanato', 'Ar condicionado', 'Sacada'],
          nextRoom: 1,
          prevRoom: null,
        },
        {
          id: 1,
          name: 'Cozinha',
          area: 12,
          description: 'Cozinha compacta e funcional',
          color: '#fbe9e7',
          features: ['Armários', 'Cooktop', 'Espaço para geladeira'],
          nextRoom: 2,
          prevRoom: 0,
        },
        {
          id: 2,
          name: 'Quarto',
          area: 18,
          description: 'Quarto confortável',
          color: '#fce4ec',
          features: ['Ar condicionado', 'Guarda-roupa', 'Janela'],
          nextRoom: 3,
          prevRoom: 1,
        },
        {
          id: 3,
          name: 'Banheiro',
          area: 6,
          description: 'Banheiro com box',
          color: '#e0f2f1',
          features: ['Box em vidro', 'Espelho', 'Ventilação'],
          nextRoom: null,
          prevRoom: 2,
        },
      ],
    },
  ];

  // Desenhar cômodo em 3D
  useEffect(() => {
    if (!showTour || !canvasRef.current || !selectedProperty) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const room = selectedProperty.rooms[currentRoom];

    const draw3DRoom = () => {
      // Limpar canvas
      ctx.fillStyle = room.color;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Desenhar paredes em perspectiva
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Parede frontal (trapézio)
      ctx.fillStyle = room.color;
      ctx.beginPath();
      ctx.moveTo(centerX - 150, centerY + 100);
      ctx.lineTo(centerX + 150, centerY + 100);
      ctx.lineTo(centerX + 120, centerY - 100);
      ctx.lineTo(centerX - 120, centerY - 100);
      ctx.closePath();
      ctx.fill();

      // Borda da parede
      ctx.strokeStyle = '#999';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Informações do cômodo
      ctx.fillStyle = '#333';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(room.name, centerX, 40);

      ctx.font = '14px Arial';
      ctx.fillStyle = '#666';
      ctx.fillText(`${room.area}m² | ${room.description}`, centerX, 70);

      // Features
      ctx.font = '12px Arial';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#333';
      room.features.forEach((feature: string, index: number) => {
        ctx.fillText(`✓ ${feature}`, centerX - 100, 120 + index * 25);
      });

      // Dimensões
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      if (measurements[currentRoom]) {
        ctx.fillText(`Medida: ${measurements[currentRoom]}`, centerX, canvas.height - 40);
      }

      // Indicador de progresso
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, (canvas.width * (currentRoom + 1)) / selectedProperty.rooms.length, 5);

      requestAnimationFrame(draw3DRoom);
    };

    draw3DRoom();
  }, [showTour, selectedProperty, currentRoom, measurements]);

  const startTour = () => {
    setCurrentRoom(0);
    setShowTour(true);
  };

  const nextRoom = () => {
    const room = selectedProperty.rooms[currentRoom];
    if (room.nextRoom !== null) {
      setCurrentRoom(room.nextRoom);
    }
  };

  const prevRoom = () => {
    const room = selectedProperty.rooms[currentRoom];
    if (room.prevRoom !== null) {
      setCurrentRoom(room.prevRoom);
    }
  };

  const saveNote = () => {
    setNotes(prev => ({
      ...prev,
      [currentRoom]: selectedRoomNote,
    }));
    setShowNoteEditor(false);
  };

  const captureScreenshot = () => {
    if (canvasRef.current) {
      const link = document.createElement('a');
      link.href = canvasRef.current.toDataURL('image/png');
      link.download = `tour-${selectedProperty.title}-${selectedProperty.rooms[currentRoom].name}-${Date.now()}.png`;
      link.click();
    }
  };

  const endTour = () => {
    setShowTour(false);
    setCurrentRoom(0);
  };

  if (showTour && selectedProperty) {
    const room = selectedProperty.rooms[currentRoom];

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-24">
        {/* Canvas 3D */}
        <div className="relative w-full bg-black aspect-video">
          <canvas
            ref={canvasRef}
            className="w-full h-full"
            width={640}
            height={480}
          />

          {/* Controles Overlay */}
          <div className="absolute inset-0 flex flex-col justify-between p-4 pointer-events-none">
            {/* Top */}
            <div className="flex justify-between items-start">
              <div className="bg-emerald-500 text-white px-3 py-1 rounded-full text-sm font-bold pointer-events-auto">
                TOUR VIRTUAL
              </div>
              <Button
                onClick={endTour}
                size="sm"
                variant="ghost"
                className="pointer-events-auto"
              >
                <X size={20} />
              </Button>
            </div>

            {/* Bottom */}
            <div className="flex justify-between items-end gap-2 pointer-events-auto">
              <Button
                onClick={prevRoom}
                disabled={room.prevRoom === null}
                size="sm"
                variant="outline"
              >
                <ChevronLeft size={16} /> Anterior
              </Button>

              <div className="text-white text-xs bg-black/50 px-2 py-1 rounded">
                {currentRoom + 1} / {selectedProperty.rooms.length}
              </div>

              <Button
                onClick={nextRoom}
                disabled={room.nextRoom === null}
                size="sm"
                variant="outline"
              >
                Próximo <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </div>

        {/* Controles */}
        <div className="container py-4 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            <Button
              onClick={captureScreenshot}
              size="sm"
              className="bg-blue-500 hover:bg-blue-600"
            >
              <Camera size={16} /> Capturar
            </Button>
            <Button
              onClick={() => setShowNoteEditor(true)}
              size="sm"
              variant="outline"
            >
              <MessageSquare size={16} /> Nota
            </Button>
            <Button
              onClick={() => {
                const measure = prompt('Digite a medida (ex: 5m x 4m):');
                if (measure) {
                  setMeasurements(prev => ({
                    ...prev,
                    [currentRoom]: measure,
                  }));
                }
              }}
              size="sm"
              variant="outline"
            >
              <Ruler size={16} /> Medir
            </Button>
          </div>

          {/* Editor de Notas */}
          {showNoteEditor && (
            <Card className="bg-slate-800/50 border-slate-700 p-4 space-y-2">
              <label className="text-sm text-slate-300">Anotação para {room.name}</label>
              <textarea
                value={selectedRoomNote}
                onChange={(e) => setSelectedRoomNote(e.target.value)}
                placeholder="Digite suas observações sobre este cômodo..."
                className="w-full bg-slate-700/50 border border-slate-600 rounded p-2 text-white text-sm"
                rows={3}
              />
              <div className="flex gap-2">
                <Button onClick={saveNote} size="sm" className="flex-1 bg-emerald-500 hover:bg-emerald-600">
                  Salvar
                </Button>
                <Button
                  onClick={() => setShowNoteEditor(false)}
                  size="sm"
                  variant="outline"
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </Card>
          )}

          {/* Resumo do Cômodo */}
          <Card className="bg-slate-800/50 border-slate-700 p-4">
            <h3 className="font-bold text-white mb-2">{room.name}</h3>
            <p className="text-sm text-slate-300 mb-3">{room.description}</p>
            {notes[currentRoom] && (
              <div className="bg-slate-700/50 p-2 rounded text-sm text-slate-200 mb-2">
                <strong>Sua nota:</strong> {notes[currentRoom]}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
              <div>📐 Área: {room.area}m²</div>
              {measurements[currentRoom] && <div>📏 {measurements[currentRoom]}</div>}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-slate-900/80 border-b border-slate-700">
        <div className="container py-4">
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <Home className="text-emerald-400" />
            Tour Virtual em AR
          </h1>
          <p className="text-sm text-slate-400">Explore os cômodos do imóvel em 3D</p>
        </div>
      </div>

      {/* Seleção de Imóvel */}
      <div className="container py-6 space-y-6">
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
                  <div className="flex-1">
                    <h3 className="font-bold text-white mb-1">{property.title}</h3>
                    <p className="text-sm text-slate-400">{property.location}</p>
                  </div>
                  {selectedProperty?.id === property.id && (
                    <div className="text-emerald-400 font-bold">✓</div>
                  )}
                </div>
                <div className="flex gap-4 text-xs text-slate-300">
                  <span>💰 R$ {(property.price / 1000).toFixed(0)}k</span>
                  <span>📐 {property.area}m²</span>
                  <span>🛏️ {property.bedrooms} quartos</span>
                  <span>🚿 {property.bathrooms} banheiros</span>
                </div>
                <div className="mt-2 text-xs text-slate-400">
                  {property.rooms.length} cômodos para explorar
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Botão de Iniciar Tour */}
        {selectedProperty && (
          <Button
            onClick={startTour}
            size="lg"
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
          >
            <Home size={20} /> Iniciar Tour Virtual
          </Button>
        )}

        {/* Informações */}
        <Card className="bg-slate-800/50 border-slate-700 p-4">
          <h3 className="font-bold text-white mb-2">💡 Como Funciona</h3>
          <ul className="text-sm text-slate-300 space-y-1">
            <li>• Selecione um imóvel para explorar</li>
            <li>• Navegue entre cômodos com os botões</li>
            <li>• Adicione notas sobre cada ambiente</li>
            <li>• Meça espaços com a ferramenta de medição</li>
            <li>• Capture screenshots para compartilhar</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
