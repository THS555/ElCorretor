import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { 
  Film, Play, Sparkles, Building2, Minimize2, Briefcase, 
  Music, Clock, Image, Type, Palette, Download, Share2,
  ChevronLeft, Check, Loader2, Eye
} from 'lucide-react';
import { useLocation } from 'wouter';

type VideoTemplate = {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  transitionType: 'fade' | 'slide' | 'zoom' | 'dissolve';
  musicGenre: string;
  duration: number;
  features: string[];
  preview: string;
};

const TEMPLATES: VideoTemplate[] = [
  {
    id: 'luxo',
    name: 'Luxo Premium',
    description: 'Elegância e sofisticação para imóveis de alto padrão',
    icon: <Sparkles className="h-6 w-6" />,
    primaryColor: '#D4AF37',
    secondaryColor: '#1a1a2e',
    fontFamily: 'Playfair Display',
    transitionType: 'dissolve',
    musicGenre: 'Clássica Orquestral',
    duration: 45,
    features: ['Transições suaves', 'Efeitos de brilho', 'Tipografia elegante', 'Música orquestral'],
    preview: '/templates/luxo-preview.mp4'
  },
  {
    id: 'minimalista',
    name: 'Minimalista Clean',
    description: 'Design limpo e moderno para qualquer tipo de imóvel',
    icon: <Minimize2 className="h-6 w-6" />,
    primaryColor: '#ffffff',
    secondaryColor: '#0a0a0a',
    fontFamily: 'Inter',
    transitionType: 'fade',
    musicGenre: 'Ambient Eletrônico',
    duration: 30,
    features: ['Espaço em branco', 'Animações sutis', 'Foco nas imagens', 'Som ambiente'],
    preview: '/templates/minimalista-preview.mp4'
  },
  {
    id: 'corporativo',
    name: 'Corporativo Profissional',
    description: 'Apresentação formal para investidores e empresas',
    icon: <Briefcase className="h-6 w-6" />,
    primaryColor: '#2563eb',
    secondaryColor: '#1e293b',
    fontFamily: 'Roboto',
    transitionType: 'slide',
    musicGenre: 'Corporate Inspiracional',
    duration: 60,
    features: ['Gráficos de dados', 'Infográficos', 'Estatísticas', 'Narração profissional'],
    preview: '/templates/corporativo-preview.mp4'
  }
];

export default function VideoTemplatesPage() {
  const [, navigate] = useLocation();
  const [selectedTemplate, setSelectedTemplate] = useState<VideoTemplate | null>(null);
  const [step, setStep] = useState<'select' | 'customize' | 'preview' | 'export'>('select');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  
  // Customization options
  const [customization, setCustomization] = useState({
    title: 'Apresentação de Imóveis',
    subtitle: 'ElCorretor - Seu corretor de confiança',
    duration: 30,
    showPrice: true,
    showAddress: true,
    showFeatures: true,
    musicVolume: 70,
    transitionSpeed: 'normal' as 'slow' | 'normal' | 'fast',
    watermark: true,
    quality: '1080p' as '720p' | '1080p' | '4k',
    aspectRatio: '16:9' as '16:9' | '9:16' | '1:1',
  });

  const handleSelectTemplate = (template: VideoTemplate) => {
    setSelectedTemplate(template);
    setCustomization(prev => ({
      ...prev,
      duration: template.duration
    }));
    setStep('customize');
  };

  const handleGenerateVideo = async () => {
    setStep('export');
    setIsGenerating(true);
    setProgress(0);

    // Simulate video generation progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsGenerating(false);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 500);
  };

  const getTransitionSpeedMs = () => {
    switch (customization.transitionSpeed) {
      case 'slow': return 2000;
      case 'fast': return 500;
      default: return 1000;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-slate-900/80 border-b border-slate-700">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => step === 'select' ? navigate('/') : setStep('select')}>
              <ChevronLeft className="h-5 w-5 text-white" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <Film className="h-5 w-5 text-emerald-400" />
                Templates de Vídeo
              </h1>
              <p className="text-xs text-slate-400">
                {step === 'select' && 'Escolha um template para sua apresentação'}
                {step === 'customize' && 'Personalize seu vídeo'}
                {step === 'preview' && 'Visualize o resultado'}
                {step === 'export' && 'Exportando vídeo...'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {/* Step 1: Select Template */}
        {step === 'select' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Escolha seu Template</h2>
              <p className="text-slate-400">Selecione o estilo que melhor representa seu imóvel</p>
            </div>

            <div className="grid gap-6">
              {TEMPLATES.map((template) => (
                <Card 
                  key={template.id}
                  className={`bg-slate-800/50 border-slate-700 cursor-pointer transition-all hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 ${
                    selectedTemplate?.id === template.id ? 'border-emerald-500 ring-2 ring-emerald-500/30' : ''
                  }`}
                  onClick={() => handleSelectTemplate(template)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div 
                        className="p-4 rounded-xl"
                        style={{ backgroundColor: template.primaryColor + '20' }}
                      >
                        <div style={{ color: template.primaryColor }}>
                          {template.icon}
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-white mb-1">{template.name}</h3>
                        <p className="text-sm text-slate-400 mb-3">{template.description}</p>
                        <div className="flex flex-wrap gap-2">
                          {template.features.map((feature, i) => (
                            <span 
                              key={i}
                              className="px-2 py-1 rounded-full text-xs bg-slate-700 text-slate-300"
                            >
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-slate-400">Duração</p>
                        <p className="text-lg font-bold text-white">{template.duration}s</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Customize */}
        {step === 'customize' && selectedTemplate && (
          <div className="space-y-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Type className="h-5 w-5 text-emerald-400" />
                  Textos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Título Principal</Label>
                  <Input
                    value={customization.title}
                    onChange={(e) => setCustomization(prev => ({ ...prev, title: e.target.value }))}
                    className="bg-slate-700 border-slate-600 text-white"
                    placeholder="Título da apresentação"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Subtítulo</Label>
                  <Input
                    value={customization.subtitle}
                    onChange={(e) => setCustomization(prev => ({ ...prev, subtitle: e.target.value }))}
                    className="bg-slate-700 border-slate-600 text-white"
                    placeholder="Subtítulo ou slogan"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Image className="h-5 w-5 text-emerald-400" />
                  Conteúdo
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-slate-300">Mostrar Preço</Label>
                  <Switch
                    checked={customization.showPrice}
                    onCheckedChange={(checked) => setCustomization(prev => ({ ...prev, showPrice: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-slate-300">Mostrar Endereço</Label>
                  <Switch
                    checked={customization.showAddress}
                    onCheckedChange={(checked) => setCustomization(prev => ({ ...prev, showAddress: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-slate-300">Mostrar Características</Label>
                  <Switch
                    checked={customization.showFeatures}
                    onCheckedChange={(checked) => setCustomization(prev => ({ ...prev, showFeatures: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-slate-300">Marca d'água ElCorretor</Label>
                  <Switch
                    checked={customization.watermark}
                    onCheckedChange={(checked) => setCustomization(prev => ({ ...prev, watermark: checked }))}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Music className="h-5 w-5 text-emerald-400" />
                  Áudio
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-slate-300">Volume da Música</Label>
                    <span className="text-emerald-400 font-bold">{customization.musicVolume}%</span>
                  </div>
                  <Slider
                    value={[customization.musicVolume]}
                    onValueChange={([v]) => setCustomization(prev => ({ ...prev, musicVolume: v }))}
                    min={0}
                    max={100}
                    step={5}
                  />
                </div>
                <div className="p-3 rounded-lg bg-slate-700/50">
                  <p className="text-sm text-slate-400">Música: <span className="text-white">{selectedTemplate.musicGenre}</span></p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Clock className="h-5 w-5 text-emerald-400" />
                  Timing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-slate-300">Duração Total</Label>
                    <span className="text-emerald-400 font-bold">{customization.duration}s</span>
                  </div>
                  <Slider
                    value={[customization.duration]}
                    onValueChange={([v]) => setCustomization(prev => ({ ...prev, duration: v }))}
                    min={15}
                    max={120}
                    step={5}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Velocidade das Transições</Label>
                  <div className="flex gap-2">
                    {(['slow', 'normal', 'fast'] as const).map((speed) => (
                      <Button
                        key={speed}
                        variant={customization.transitionSpeed === speed ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setCustomization(prev => ({ ...prev, transitionSpeed: speed }))}
                        className={customization.transitionSpeed === speed 
                          ? 'bg-emerald-600 text-white' 
                          : 'border-slate-600 text-slate-300'}
                      >
                        {speed === 'slow' ? 'Lento' : speed === 'normal' ? 'Normal' : 'Rápido'}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Palette className="h-5 w-5 text-emerald-400" />
                  Qualidade
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Resolução</Label>
                  <div className="flex gap-2">
                    {(['720p', '1080p', '4k'] as const).map((quality) => (
                      <Button
                        key={quality}
                        variant={customization.quality === quality ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setCustomization(prev => ({ ...prev, quality }))}
                        className={customization.quality === quality 
                          ? 'bg-emerald-600 text-white' 
                          : 'border-slate-600 text-slate-300'}
                      >
                        {quality}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Proporção</Label>
                  <div className="flex gap-2">
                    {(['16:9', '9:16', '1:1'] as const).map((ratio) => (
                      <Button
                        key={ratio}
                        variant={customization.aspectRatio === ratio ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setCustomization(prev => ({ ...prev, aspectRatio: ratio }))}
                        className={customization.aspectRatio === ratio 
                          ? 'bg-emerald-600 text-white' 
                          : 'border-slate-600 text-slate-300'}
                      >
                        {ratio === '16:9' ? 'Paisagem' : ratio === '9:16' ? 'Retrato' : 'Quadrado'}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setStep('preview')}
                className="flex-1 border-slate-600 text-slate-300"
              >
                <Eye className="h-4 w-4 mr-2" />
                Pré-visualizar
              </Button>
              <Button
                onClick={handleGenerateVideo}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Film className="h-4 w-4 mr-2" />
                Gerar Vídeo
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Preview */}
        {step === 'preview' && selectedTemplate && (
          <div className="space-y-6">
            <Card className="bg-slate-800/50 border-slate-700 overflow-hidden">
              <div 
                className="aspect-video bg-black flex items-center justify-center"
                style={{
                  aspectRatio: customization.aspectRatio === '16:9' ? '16/9' : customization.aspectRatio === '9:16' ? '9/16' : '1/1'
                }}
              >
                <div className="text-center">
                  <Play className="h-16 w-16 text-white/50 mx-auto mb-4" />
                  <p className="text-white/70">Pré-visualização do Template</p>
                  <p className="text-emerald-400 font-bold">{selectedTemplate.name}</p>
                </div>
              </div>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="py-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-slate-400">Template</p>
                    <p className="text-white font-medium">{selectedTemplate.name}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Duração</p>
                    <p className="text-white font-medium">{customization.duration}s</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Qualidade</p>
                    <p className="text-white font-medium">{customization.quality}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Proporção</p>
                    <p className="text-white font-medium">{customization.aspectRatio}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setStep('customize')}
                className="flex-1 border-slate-600 text-slate-300"
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
              <Button
                onClick={handleGenerateVideo}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Film className="h-4 w-4 mr-2" />
                Gerar Vídeo
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Export */}
        {step === 'export' && (
          <div className="space-y-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="py-8">
                <div className="text-center">
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-16 w-16 text-emerald-400 mx-auto mb-4 animate-spin" />
                      <h3 className="text-xl font-bold text-white mb-2">Gerando seu vídeo...</h3>
                      <p className="text-slate-400 mb-6">Isso pode levar alguns minutos</p>
                      
                      <div className="w-full bg-slate-700 rounded-full h-3 mb-2">
                        <div 
                          className="bg-emerald-500 h-3 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                      <p className="text-emerald-400 font-bold">{Math.round(Math.min(progress, 100))}%</p>
                    </>
                  ) : (
                    <>
                      <Check className="h-16 w-16 text-emerald-400 mx-auto mb-4" />
                      <h3 className="text-xl font-bold text-white mb-2">Vídeo Gerado com Sucesso!</h3>
                      <p className="text-slate-400 mb-6">Seu vídeo está pronto para download</p>
                      
                      <div className="flex gap-3 justify-center">
                        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                          <Download className="h-4 w-4 mr-2" />
                          Baixar MP4
                        </Button>
                        <Button variant="outline" className="border-slate-600 text-slate-300">
                          <Share2 className="h-4 w-4 mr-2" />
                          Compartilhar
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {!isGenerating && (
              <Button
                variant="outline"
                onClick={() => setStep('select')}
                className="w-full border-slate-600 text-slate-300"
              >
                Criar Novo Vídeo
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
