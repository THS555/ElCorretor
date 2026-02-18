import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { 
  Film, Folder, FolderPlus, FileVideo, Download, Share2, 
  Trash2, Edit2, MoreVertical, Search, ChevronLeft, Check,
  X, Play, Clock, HardDrive
} from 'lucide-react';
import { useLocation } from 'wouter';

interface VideoFile {
  id: string;
  name: string;
  folder: string;
  size: number;
  duration: number;
  createdAt: Date;
  thumbnail: string;
  url: string;
  template: string;
  properties: number;
}

interface VideoFolder {
  id: string;
  name: string;
  count: number;
  createdAt: Date;
}

export default function VideoFilesManagerPage() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [editingFile, setEditingFile] = useState<string | null>(null);
  const [newFileName, setNewFileName] = useState('');
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Mock data
  const [folders, setFolders] = useState<VideoFolder[]>([
    { id: '1', name: 'Apresentações Luxo', count: 5, createdAt: new Date() },
    { id: '2', name: 'Clientes VIP', count: 3, createdAt: new Date() },
    { id: '3', name: 'Terrenos', count: 8, createdAt: new Date() },
  ]);

  const [files, setFiles] = useState<VideoFile[]>([
    {
      id: '1',
      name: 'Casa Moderna - Floresta dos Ipês',
      folder: '1',
      size: 45000000,
      duration: 45,
      createdAt: new Date(),
      thumbnail: '/thumbnails/video1.jpg',
      url: '/videos/video1.mp4',
      template: 'Luxo Premium',
      properties: 3,
    },
    {
      id: '2',
      name: 'Terreno Centro - Nova Santa Rita',
      folder: '3',
      size: 32000000,
      duration: 30,
      createdAt: new Date(),
      thumbnail: '/thumbnails/video2.jpg',
      url: '/videos/video2.mp4',
      template: 'Minimalista',
      properties: 1,
    },
    {
      id: '3',
      name: 'Apartamento Vista Mar',
      folder: '2',
      size: 58000000,
      duration: 60,
      createdAt: new Date(),
      thumbnail: '/thumbnails/video3.jpg',
      url: '/videos/video3.mp4',
      template: 'Corporativo',
      properties: 5,
    },
  ]);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const filteredFiles = files.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFolder = !selectedFolder || file.folder === selectedFolder;
    return matchesSearch && matchesFolder;
  });

  const handleRenameFile = (fileId: string) => {
    if (newFileName.trim()) {
      setFiles(files.map(f => f.id === fileId ? { ...f, name: newFileName } : f));
      setEditingFile(null);
      setNewFileName('');
    }
  };

  const handleDeleteFile = (fileId: string) => {
    if (confirm('Tem certeza que deseja excluir este vídeo?')) {
      setFiles(files.filter(f => f.id !== fileId));
    }
  };

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      const newFolder: VideoFolder = {
        id: Date.now().toString(),
        name: newFolderName,
        count: 0,
        createdAt: new Date(),
      };
      setFolders([...folders, newFolder]);
      setNewFolderName('');
      setShowNewFolder(false);
    }
  };

  const handleMoveToFolder = (fileId: string, folderId: string) => {
    setFiles(files.map(f => f.id === fileId ? { ...f, folder: folderId } : f));
  };

  const totalSize = files.reduce((acc, f) => acc + f.size, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-slate-900/80 border-b border-slate-700">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ChevronLeft className="h-5 w-5 text-white" />
            </Button>
            <div className="flex-1">
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <Folder className="h-5 w-5 text-emerald-400" />
                Gerenciador de Vídeos
              </h1>
              <p className="text-xs text-slate-400">
                {files.length} vídeos • {formatFileSize(totalSize)} total
              </p>
            </div>
            <Button
              onClick={() => setShowNewFolder(true)}
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <FolderPlus className="h-4 w-4 mr-1" />
              Nova Pasta
            </Button>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar vídeos..."
            className="pl-10 bg-slate-800 border-slate-700 text-white"
          />
        </div>

        {/* Folders */}
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-slate-400">Pastas</h2>
          <div className="grid grid-cols-2 gap-3">
            <Card
              className={`bg-slate-800/50 border-slate-700 cursor-pointer transition-all hover:border-emerald-500/50 ${
                !selectedFolder ? 'border-emerald-500 ring-1 ring-emerald-500/30' : ''
              }`}
              onClick={() => setSelectedFolder(null)}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <Folder className="h-8 w-8 text-emerald-400" />
                <div>
                  <p className="font-medium text-white">Todos</p>
                  <p className="text-xs text-slate-400">{files.length} vídeos</p>
                </div>
              </CardContent>
            </Card>
            
            {folders.map((folder) => (
              <Card
                key={folder.id}
                className={`bg-slate-800/50 border-slate-700 cursor-pointer transition-all hover:border-emerald-500/50 ${
                  selectedFolder === folder.id ? 'border-emerald-500 ring-1 ring-emerald-500/30' : ''
                }`}
                onClick={() => setSelectedFolder(folder.id)}
              >
                <CardContent className="p-4 flex items-center gap-3">
                  <Folder className="h-8 w-8 text-amber-400" />
                  <div>
                    <p className="font-medium text-white">{folder.name}</p>
                    <p className="text-xs text-slate-400">
                      {files.filter(f => f.folder === folder.id).length} vídeos
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* New Folder Modal */}
        {showNewFolder && (
          <Card className="bg-slate-800/90 border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Input
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Nome da pasta..."
                  className="flex-1 bg-slate-700 border-slate-600 text-white"
                  autoFocus
                />
                <Button
                  onClick={handleCreateFolder}
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  <Check className="h-4 w-4" />
                </Button>
                <Button
                  onClick={() => setShowNewFolder(false)}
                  size="sm"
                  variant="outline"
                  className="border-slate-600"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Files */}
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-slate-400">
            Vídeos {selectedFolder && `em "${folders.find(f => f.id === selectedFolder)?.name}"`}
          </h2>
          
          {filteredFiles.length === 0 ? (
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="py-12 text-center">
                <FileVideo className="h-12 w-12 text-slate-500 mx-auto mb-4" />
                <p className="text-slate-400">Nenhum vídeo encontrado</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredFiles.map((file) => (
                <Card key={file.id} className="bg-slate-800/50 border-slate-700 overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex">
                      {/* Thumbnail */}
                      <div className="w-32 h-24 bg-slate-700 flex items-center justify-center relative">
                        <Play className="h-8 w-8 text-white/50" />
                        <span className="absolute bottom-1 right-1 bg-black/70 text-white text-xs px-1 rounded">
                          {formatDuration(file.duration)}
                        </span>
                      </div>
                      
                      {/* Info */}
                      <div className="flex-1 p-3">
                        {editingFile === file.id ? (
                          <div className="flex items-center gap-2 mb-2">
                            <Input
                              value={newFileName}
                              onChange={(e) => setNewFileName(e.target.value)}
                              className="flex-1 h-8 bg-slate-700 border-slate-600 text-white text-sm"
                              autoFocus
                            />
                            <Button
                              onClick={() => handleRenameFile(file.id)}
                              size="sm"
                              className="h-8 bg-emerald-600"
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                            <Button
                              onClick={() => setEditingFile(null)}
                              size="sm"
                              variant="outline"
                              className="h-8 border-slate-600"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ) : (
                          <h3 className="font-medium text-white text-sm mb-1 line-clamp-1">
                            {file.name}
                          </h3>
                        )}
                        
                        <div className="flex items-center gap-3 text-xs text-slate-400 mb-2">
                          <span className="flex items-center gap-1">
                            <HardDrive className="h-3 w-3" />
                            {formatFileSize(file.size)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Film className="h-3 w-3" />
                            {file.template}
                          </span>
                          <span>{file.properties} imóveis</span>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs border-slate-600 text-slate-300"
                            onClick={() => {
                              setEditingFile(file.id);
                              setNewFileName(file.name);
                            }}
                          >
                            <Edit2 className="h-3 w-3 mr-1" />
                            Renomear
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs border-emerald-600 text-emerald-400"
                          >
                            <Download className="h-3 w-3 mr-1" />
                            Baixar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs border-blue-600 text-blue-400"
                          >
                            <Share2 className="h-3 w-3 mr-1" />
                            Enviar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs border-red-600 text-red-400"
                            onClick={() => handleDeleteFile(file.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Storage Info */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="py-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">Armazenamento Usado</span>
              <span className="text-sm text-white font-medium">{formatFileSize(totalSize)} / 10 GB</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-emerald-500 h-2 rounded-full"
                style={{ width: `${(totalSize / (10 * 1024 * 1024 * 1024)) * 100}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
