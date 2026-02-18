import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Upload, Search, Box, Eye, Link2, Download, Trash2, RefreshCw } from 'lucide-react';

/**
 * Integração com SketchUp
 * Importar e visualizar projetos 3D
 */
export default function SketchUpIntegration() {
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [warehouseResults, setWarehouseResults] = useState<any[]>([]);
  const [linkedProperties, setLinkedProperties] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Mock de projetos locais
  const mockProjects = [
    {
      id: '1',
      name: 'Casa Moderna 3D',
      file: 'casa_moderna.skp',
      size: '15.2 MB',
      thumbnail: null,
      createdAt: '2024-01-15',
      linkedPropertyId: null,
    },
    {
      id: '2',
      name: 'Apartamento Compacto',
      file: 'apto_compacto.skp',
      size: '8.7 MB',
      thumbnail: null,
      createdAt: '2024-01-10',
      linkedPropertyId: null,
    },
  ];

  // Mock de resultados do 3D Warehouse
  const mockWarehouseResults = [
    {
      id: 'w1',
      name: 'Modern House Design',
      author: 'SketchUp Team',
      downloads: 15420,
      thumbnail: null,
      url: 'https://3dwarehouse.sketchup.com/model/123',
    },
    {
      id: 'w2',
      name: 'Brazilian Style Home',
      author: 'ArchiDesign',
      downloads: 8750,
      thumbnail: null,
      url: 'https://3dwarehouse.sketchup.com/model/456',
    },
    {
      id: 'w3',
      name: 'Minimalist Apartment',
      author: 'ModernArch',
      downloads: 12300,
      thumbnail: null,
      url: 'https://3dwarehouse.sketchup.com/model/789',
    },
  ];

  useEffect(() => {
    setProjects(mockProjects);
  }, []);

  // Buscar no 3D Warehouse
  const searchWarehouse = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);

    // Simular busca
    await new Promise(resolve => setTimeout(resolve, 1500));

    setWarehouseResults(mockWarehouseResults.filter(r =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase())
    ));

    setIsSearching(false);
  };

  // Upload de arquivo SKP
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Verificar extensão
    if (!file.name.endsWith('.skp')) {
      alert('Por favor, selecione um arquivo .skp do SketchUp');
      return;
    }

    const newProject = {
      id: Date.now().toString(),
      name: file.name.replace('.skp', ''),
      file: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      thumbnail: null,
      createdAt: new Date().toISOString().split('T')[0],
      linkedPropertyId: null,
    };

    setProjects(prev => [newProject, ...prev]);
    alert(`Projeto "${newProject.name}" importado com sucesso!`);
  };

  // Baixar do 3D Warehouse
  const downloadFromWarehouse = async (item: any) => {
    // Simular download
    alert(`Baixando "${item.name}" do 3D Warehouse...`);

    await new Promise(resolve => setTimeout(resolve, 2000));

    const newProject = {
      id: Date.now().toString(),
      name: item.name,
      file: `${item.name.toLowerCase().replace(/\s+/g, '_')}.skp`,
      size: '12.5 MB',
      thumbnail: null,
      createdAt: new Date().toISOString().split('T')[0],
      linkedPropertyId: null,
      source: '3D Warehouse',
    };

    setProjects(prev => [newProject, ...prev]);
    alert(`"${item.name}" baixado e adicionado aos projetos!`);
  };

  // Vincular projeto a imóvel
  const linkToProperty = (projectId: string) => {
    const propertyId = prompt('Digite o ID do imóvel para vincular:');
    if (propertyId) {
      setLinkedProperties(prev => ({
        ...prev,
        [projectId]: propertyId,
      }));
      alert(`Projeto vinculado ao imóvel ${propertyId}`);
    }
  };

  // Visualizar projeto 3D
  const viewProject = (project: any) => {
    setSelectedProject(project);
  };

  // Renderizar visualização 3D simplificada
  useEffect(() => {
    if (!selectedProject || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rotation = 0;

    const draw = () => {
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Desenhar cubo 3D rotacionando
      ctx.save();
      ctx.translate(centerX, centerY);

      const size = 80;
      const offset = Math.sin(rotation) * 20;

      // Face frontal
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.moveTo(-size + offset, -size);
      ctx.lineTo(size + offset, -size);
      ctx.lineTo(size, size);
      ctx.lineTo(-size, size);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Face superior
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.moveTo(-size + offset, -size);
      ctx.lineTo(size + offset, -size);
      ctx.lineTo(size + offset + 30, -size - 30);
      ctx.lineTo(-size + offset + 30, -size - 30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Face lateral
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.moveTo(size + offset, -size);
      ctx.lineTo(size + offset + 30, -size - 30);
      ctx.lineTo(size + 30, size - 30);
      ctx.lineTo(size, size);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();

      // Informações
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(selectedProject.name, centerX, 30);

      ctx.font = '12px Arial';
      ctx.fillStyle = '#888';
      ctx.fillText('Visualização 3D Simplificada', centerX, canvas.height - 20);

      rotation += 0.02;
      requestAnimationFrame(draw);
    };

    draw();
  }, [selectedProject]);

  // Excluir projeto
  const deleteProject = (projectId: string) => {
    if (confirm('Tem certeza que deseja excluir este projeto?')) {
      setProjects(prev => prev.filter(p => p.id !== projectId));
      if (selectedProject?.id === projectId) {
        setSelectedProject(null);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-slate-900/80 border-b border-slate-700">
        <div className="container py-4">
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <Box className="text-orange-400" />
            Integração SketchUp
          </h1>
          <p className="text-sm text-slate-400">Importe e vincule projetos 3D aos imóveis</p>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {/* Upload de Arquivo */}
        <Card className="bg-slate-800/50 border-slate-700 p-4">
          <h3 className="font-bold text-white mb-3 flex items-center gap-2">
            <Upload size={18} /> Importar Projeto
          </h3>
          <input
            type="file"
            ref={fileInputRef}
            accept=".skp"
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-orange-500 hover:bg-orange-600"
          >
            <Upload size={16} /> Selecionar Arquivo .SKP
          </Button>
          <p className="text-xs text-slate-400 mt-2 text-center">
            Suporta arquivos do SketchUp (.skp)
          </p>
        </Card>

        {/* Busca no 3D Warehouse */}
        <Card className="bg-slate-800/50 border-slate-700 p-4">
          <h3 className="font-bold text-white mb-3 flex items-center gap-2">
            <Search size={18} /> 3D Warehouse
          </h3>
          <div className="flex gap-2 mb-3">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar modelos 3D..."
              className="bg-slate-700/50 border-slate-600"
              onKeyPress={(e) => e.key === 'Enter' && searchWarehouse()}
            />
            <Button
              onClick={searchWarehouse}
              disabled={isSearching}
              className="bg-blue-500 hover:bg-blue-600"
            >
              {isSearching ? <RefreshCw className="animate-spin" size={16} /> : <Search size={16} />}
            </Button>
          </div>

          {/* Resultados da busca */}
          {warehouseResults.length > 0 && (
            <div className="space-y-2">
              {warehouseResults.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2 bg-slate-700/30 rounded"
                >
                  <div>
                    <p className="text-sm text-white font-medium">{item.name}</p>
                    <p className="text-xs text-slate-400">
                      Por {item.author} • {item.downloads.toLocaleString()} downloads
                    </p>
                  </div>
                  <Button
                    onClick={() => downloadFromWarehouse(item)}
                    size="sm"
                    variant="outline"
                  >
                    <Download size={14} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Visualizador 3D */}
        {selectedProject && (
          <Card className="bg-slate-800/50 border-slate-700 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Eye size={18} /> Visualização 3D
              </h3>
              <Button
                onClick={() => setSelectedProject(null)}
                size="sm"
                variant="ghost"
              >
                Fechar
              </Button>
            </div>
            <canvas
              ref={canvasRef}
              width={400}
              height={300}
              className="w-full rounded bg-slate-900"
            />
            <div className="mt-3 flex gap-2">
              <Button
                onClick={() => linkToProperty(selectedProject.id)}
                size="sm"
                className="flex-1 bg-emerald-500 hover:bg-emerald-600"
              >
                <Link2 size={14} /> Vincular a Imóvel
              </Button>
              <Button
                onClick={() => alert('Abrindo em AR...')}
                size="sm"
                variant="outline"
                className="flex-1"
              >
                <Box size={14} /> Ver em AR
              </Button>
            </div>
          </Card>
        )}

        {/* Lista de Projetos */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-white">Meus Projetos</h2>
          {projects.length === 0 ? (
            <Card className="bg-slate-800/50 border-slate-700 p-8 text-center">
              <Box size={48} className="mx-auto text-slate-600 mb-3" />
              <p className="text-slate-400">Nenhum projeto importado</p>
              <p className="text-sm text-slate-500">
                Importe um arquivo .skp ou baixe do 3D Warehouse
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {projects.map((project) => (
                <Card
                  key={project.id}
                  className="bg-slate-800/50 border-slate-700 p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-bold text-white">{project.name}</h4>
                      <p className="text-xs text-slate-400">
                        {project.file} • {project.size}
                      </p>
                      <p className="text-xs text-slate-500">
                        Criado em {project.createdAt}
                        {project.source && ` • ${project.source}`}
                      </p>
                      {linkedProperties[project.id] && (
                        <p className="text-xs text-emerald-400 mt-1">
                          ✓ Vinculado ao imóvel #{linkedProperties[project.id]}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        onClick={() => viewProject(project)}
                        size="sm"
                        variant="ghost"
                      >
                        <Eye size={14} />
                      </Button>
                      <Button
                        onClick={() => deleteProject(project.id)}
                        size="sm"
                        variant="ghost"
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Informações */}
        <Card className="bg-slate-800/50 border-slate-700 p-4">
          <h3 className="font-bold text-white mb-2">💡 Como Usar</h3>
          <ul className="text-sm text-slate-300 space-y-1">
            <li>• Importe arquivos .skp do SketchUp</li>
            <li>• Busque modelos no 3D Warehouse</li>
            <li>• Vincule projetos 3D aos imóveis cadastrados</li>
            <li>• Visualize em Realidade Aumentada</li>
            <li>• Apresente aos clientes durante visitas</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
