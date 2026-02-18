import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Video, Download, Trash2, RefreshCw, Play, Pause, Share2, Settings, Film, Music } from 'lucide-react';

interface ExportJob {
  id: string;
  type: 'tour' | 'presentation' | 'cinema';
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  outputUrl?: string;
  createdAt: string;
  slides: number;
  duration: number;
}

/**
 * Página de Exportação de Vídeos
 * Gerar MP4 de tours e apresentações
 */
export default function VideoExportPage() {
  const [jobs, setJobs] = useState<ExportJob[]>([]);
  const [selectedQuality, setSelectedQuality] = useState<string>('fullhd');
  const [isCreating, setIsCreating] = useState(false);

  // Mock de jobs
  useEffect(() => {
    setJobs([
      {
        id: 'job-1',
        type: 'cinema',
        status: 'completed',
        progress: 100,
        outputUrl: '/exports/apresentacao-cinema.mp4',
        createdAt: new Date().toISOString(),
        slides: 5,
        duration: 45,
      },
      {
        id: 'job-2',
        type: 'tour',
        status: 'processing',
        progress: 65,
        createdAt: new Date().toISOString(),
        slides: 8,
        duration: 120,
      },
    ]);
  }, []);

  const qualityPresets = {
    mobile: { label: 'Mobile (720p)', resolution: '720x1280', size: '~50MB' },
    hd: { label: 'HD (720p)', resolution: '1280x720', size: '~100MB' },
    fullhd: { label: 'Full HD (1080p)', resolution: '1920x1080', size: '~200MB' },
    '4k': { label: '4K Ultra HD', resolution: '3840x2160', size: '~500MB' },
    automotive: { label: 'Automotivo', resolution: '1920x720', size: '~150MB' },
  };

  const createNewExport = async (type: 'tour' | 'presentation' | 'cinema') => {
    setIsCreating(true);

    // Simular criação
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newJob: ExportJob = {
      id: `job-${Date.now()}`,
      type,
      status: 'processing',
      progress: 0,
      createdAt: new Date().toISOString(),
      slides: Math.floor(Math.random() * 10) + 3,
      duration: Math.floor(Math.random() * 120) + 30,
    };

    setJobs(prev => [newJob, ...prev]);
    setIsCreating(false);

    // Simular progresso
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setJobs(prev => prev.map(j => 
          j.id === newJob.id 
            ? { ...j, status: 'completed', progress: 100, outputUrl: `/exports/${newJob.id}.mp4` }
            : j
        ));
      } else {
        setJobs(prev => prev.map(j => 
          j.id === newJob.id ? { ...j, progress: Math.round(progress) } : j
        ));
      }
    }, 500);
  };

  const deleteJob = (jobId: string) => {
    if (confirm('Tem certeza que deseja excluir esta exportação?')) {
      setJobs(prev => prev.filter(j => j.id !== jobId));
    }
  };

  const shareVideo = (job: ExportJob) => {
    if (navigator.share) {
      navigator.share({
        title: `Apresentação ${job.type}`,
        text: 'Confira esta apresentação de imóveis!',
        url: job.outputUrl,
      });
    } else {
      alert('Compartilhamento não suportado neste navegador');
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'tour': return 'Tour Virtual';
      case 'presentation': return 'Apresentação';
      case 'cinema': return 'Cinema Premium';
      default: return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-emerald-400';
      case 'processing': return 'text-blue-400';
      case 'error': return 'text-red-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-slate-900/80 border-b border-slate-700">
        <div className="container py-4">
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <Video className="text-purple-400" />
            Exportar Vídeos
          </h1>
          <p className="text-sm text-slate-400">Gere vídeos MP4 de tours e apresentações</p>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {/* Criar Nova Exportação */}
        <Card className="bg-slate-800/50 border-slate-700 p-4 space-y-4">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Film size={18} /> Nova Exportação
          </h3>

          {/* Seleção de Qualidade */}
          <div className="space-y-2">
            <label className="text-sm text-slate-400">Qualidade do Vídeo</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(qualityPresets).map(([key, preset]) => (
                <button
                  key={key}
                  onClick={() => setSelectedQuality(key)}
                  className={`p-3 rounded text-left transition-all ${
                    selectedQuality === key
                      ? 'bg-purple-500/20 border-2 border-purple-500'
                      : 'bg-slate-700/30 border border-slate-600 hover:border-slate-500'
                  }`}
                >
                  <p className="text-sm font-medium text-white">{preset.label}</p>
                  <p className="text-xs text-slate-400">{preset.resolution} • {preset.size}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Botões de Criação */}
          <div className="grid grid-cols-3 gap-2">
            <Button
              onClick={() => createNewExport('tour')}
              disabled={isCreating}
              className="bg-blue-500 hover:bg-blue-600"
            >
              {isCreating ? <RefreshCw className="animate-spin" size={16} /> : <Play size={16} />}
              Tour
            </Button>
            <Button
              onClick={() => createNewExport('presentation')}
              disabled={isCreating}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {isCreating ? <RefreshCw className="animate-spin" size={16} /> : <Film size={16} />}
              Slides
            </Button>
            <Button
              onClick={() => createNewExport('cinema')}
              disabled={isCreating}
              className="bg-purple-500 hover:bg-purple-600"
            >
              {isCreating ? <RefreshCw className="animate-spin" size={16} /> : <Music size={16} />}
              Cinema
            </Button>
          </div>
        </Card>

        {/* Lista de Exportações */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-white">Exportações Recentes</h2>

          {jobs.length === 0 ? (
            <Card className="bg-slate-800/50 border-slate-700 p-8 text-center">
              <Video size={48} className="mx-auto text-slate-600 mb-3" />
              <p className="text-slate-400">Nenhuma exportação</p>
              <p className="text-sm text-slate-500">Crie uma nova exportação acima</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {jobs.map((job) => (
                <Card key={job.id} className="bg-slate-800/50 border-slate-700 p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-bold text-white flex items-center gap-2">
                        {job.type === 'cinema' && <Music size={16} className="text-purple-400" />}
                        {job.type === 'tour' && <Play size={16} className="text-blue-400" />}
                        {job.type === 'presentation' && <Film size={16} className="text-emerald-400" />}
                        {getTypeLabel(job.type)}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {job.slides} slides • {Math.floor(job.duration / 60)}:{(job.duration % 60).toString().padStart(2, '0')} min
                      </p>
                    </div>
                    <span className={`text-sm font-medium ${getStatusColor(job.status)}`}>
                      {job.status === 'completed' && '✓ Concluído'}
                      {job.status === 'processing' && `${job.progress}%`}
                      {job.status === 'error' && '✗ Erro'}
                      {job.status === 'pending' && 'Aguardando'}
                    </span>
                  </div>

                  {/* Barra de Progresso */}
                  {job.status === 'processing' && (
                    <div className="mb-3">
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div
                          className="bg-purple-500 h-2 rounded-full transition-all"
                          style={{ width: `${job.progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Ações */}
                  <div className="flex gap-2">
                    {job.status === 'completed' && (
                      <>
                        <Button
                          onClick={() => window.open(job.outputUrl, '_blank')}
                          size="sm"
                          className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                        >
                          <Download size={14} /> Baixar
                        </Button>
                        <Button
                          onClick={() => shareVideo(job)}
                          size="sm"
                          variant="outline"
                          className="flex-1"
                        >
                          <Share2 size={14} /> Compartilhar
                        </Button>
                      </>
                    )}
                    <Button
                      onClick={() => deleteJob(job.id)}
                      size="sm"
                      variant="ghost"
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Dicas */}
        <Card className="bg-slate-800/50 border-slate-700 p-4">
          <h3 className="font-bold text-white mb-2">💡 Dicas de Exportação</h3>
          <ul className="text-sm text-slate-300 space-y-1">
            <li>• Use <strong>Full HD</strong> para melhor qualidade em TVs e monitores</li>
            <li>• Use <strong>Mobile</strong> para enviar via WhatsApp (menor tamanho)</li>
            <li>• Use <strong>Automotivo</strong> para displays de carros (formato widescreen)</li>
            <li>• Vídeos <strong>4K</strong> são ideais para apresentações profissionais</li>
            <li>• Adicione música para criar uma experiência mais envolvente</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
